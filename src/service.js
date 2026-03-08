import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = 3000;

// 增强CORS配置
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// 数据库连接池
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'workout_recipe_db',
  connectionLimit: 10
});

const JWT_SECRET = 'secret-key';

// 基础鉴权中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.status(401).json({ code: 401, message: '未登录，请先登录' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ code: 401, message: 'Token无效或已过期，请重新登录' });
  }
};

// 测试接口
app.get('/api/test', (req, res) => {
  res.json({ code: 200, message: '服务器正常' });
});

// 注册接口
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '用户名/密码不能为空' });
  }

  try {
    const [users] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length > 0) {
      return res.status(400).json({ code: 400, message: '用户名已存在，请更换用户名' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.execute('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashedPassword]);
    
    res.status(201).json({ code: 201, message: '注册成功，请登录' });
  } catch (err) {
    console.error('注册错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

// 登录接口
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ code: 400, message: '用户名/密码不能为空' });
  }

  try {
    const [users] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ code: 401, message: '用户名不存在，请检查' });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ code: 401, message: '密码错误，请检查' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ 
      code: 200, 
      message: '登录成功', 
      data: { token, user: { id: user.id, username: user.username } } 
    });
  } catch (err) {
    console.error('登录错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

app.get('/api/recipes', async (req, res) => {
  try {
    const [recipes] = await pool.execute(`
      SELECT recipe_id AS id, title, ingredients, description, steps, create_time FROM site_recipes`);
    res.json({ code: 200, data: recipes });
  } catch (err) {
    console.error('获取菜谱错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

app.get('/api/user/favorites', authenticateToken, async (req, res) => {
  try {
    const [favorites] = await pool.execute(
      'SELECT recipe_id FROM user_favorites WHERE user_id = ?',
      [req.user.userId]
    );
    res.json({ code: 200, data: favorites.map(item => Number(item.recipe_id)) });
  } catch (err) {
    console.error('获取收藏错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

app.post('/api/user/favorite', authenticateToken, async (req, res) => {
  const recipeId = Number(req.body.recipe_id);

  if (!recipeId || isNaN(recipeId) || recipeId <= 0) {
    return res.status(400).json({ code: 400, message: '菜谱ID必须为正整数，请检查' });
  }

  try {
    const [existing] = await pool.execute(
      'SELECT * FROM user_favorites WHERE user_id = ? AND recipe_id = ?',
      [req.user.userId, recipeId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ code: 400, message: `已收藏菜谱ID:${recipeId}，无需重复收藏` });
    }

    const [recipe] = await pool.execute(
      'SELECT * FROM site_recipes WHERE recipe_id = ?', 
      [recipeId]
    );
    if (recipe.length === 0) {
      return res.status(400).json({ code: 400, message: `菜谱ID:${recipeId} 不存在，请检查` });
    }

    await pool.execute(
      'INSERT INTO user_favorites (user_id, recipe_id) VALUES (?, ?)',
      [req.user.userId, recipeId]
    );
    
    res.json({ code: 200, message: `收藏菜谱ID:${recipeId} 成功` });
  } catch (err) {
    console.error('添加收藏错误:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ code: 400, message: '已收藏该菜谱，无需重复收藏' });
    } else if (err.code === 'ER_NO_SUCH_TABLE') {
      res.status(500).json({ code: 500, message: '数据库表不存在：请创建user_favorites表' });
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      res.status(500).json({ code: 500, message: '数据库权限不足，请检查账号权限' });
    } else {
      res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
    }
  }
});

app.delete('/api/user/favorite/:recipeId', authenticateToken, async (req, res) => {
  const recipeId = Number(req.params.recipeId);
  
  // 校验参数
  if (!recipeId || isNaN(recipeId) || recipeId <= 0) {
    return res.status(400).json({ code: 400, message: '菜谱ID必须为正整数，请检查' });
  }

  try {
    // 检查是否存在收藏记录
    const [existing] = await pool.execute(
      'SELECT * FROM user_favorites WHERE user_id = ? AND recipe_id = ?',
      [req.user.userId, recipeId]
    );
    if (existing.length === 0) {
      return res.status(400).json({ code: 400, message: `未收藏菜谱ID:${recipeId}，无需取消` });
    }

    await pool.execute(
      'DELETE FROM user_favorites WHERE user_id = ? AND recipe_id = ?',
      [req.user.userId, recipeId]
    );
    
    res.json({ code: 200, message: `取消收藏菜谱ID:${recipeId} 成功` });
  } catch (err) {
    console.error('取消收藏错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

// 修改密码
app.put('/api/user/password', authenticateToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ code: 400, message: '原密码/新密码不能为空' });
  }

  try {
    const [users] = await pool.execute('SELECT password FROM users WHERE id = ?', [req.user.userId]);
    if (users.length === 0) {
      return res.status(401).json({ code: 401, message: '用户不存在' });
    }

    const user = users[0];
    const isValid = await bcrypt.compare(oldPassword, user.password);
    if (!isValid) {
      return res.status(401).json({ code: 401, message: '原密码错误，请检查' });
    }

    const hashedNewPwd = await bcrypt.hash(newPassword, 10);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedNewPwd, req.user.userId]);
    
    res.json({ code: 200, message: '密码修改成功，请重新登录' });
  } catch (err) {
    console.error('修改密码错误:', err);
    res.status(500).json({ code: 500, message: '服务器错误：' + err.message });
  }
});

app.get('/api/search', authenticateToken, async (req, res) => {
  const { keyword, type = 'all' } = req.query;
  if (!keyword || !keyword.trim()) {
    return res.status(400).json({ code: 400, message: '搜索关键词不能为空' });
  }

  try {
    let sql = '';
    const likeKeyword = `%${keyword.trim()}%`; // 模糊搜索拼接
    let queryParams = [];
    if (type === 'favorite') {
      sql = `
        SELECT sr.recipe_id AS id, sr.title, sr.ingredients, sr.description, sr.steps, sr.create_time 
        FROM site_recipes sr
        JOIN user_favorites uf ON sr.recipe_id = uf.recipe_id
        WHERE uf.user_id = ? AND (sr.title LIKE ? OR sr.ingredients LIKE ?)
      `;
      queryParams = [req.user.userId, likeKeyword, likeKeyword];
    } else {
      sql = `
        SELECT recipe_id AS id, title, ingredients, description, steps, create_time 
        FROM site_recipes 
        WHERE title LIKE ? OR ingredients LIKE ?
      `;
      queryParams = [likeKeyword, likeKeyword];
    }
    const [result] = await pool.execute(sql, queryParams);
    
    res.json({
      code: 200,
      message: `搜索到 ${result.length} 条结果`,
      data: result
    });

  } catch (err) {
    console.error('搜索接口错误:', err);
    res.status(500).json({ code: 500, message: '搜索失败：' + err.message });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});