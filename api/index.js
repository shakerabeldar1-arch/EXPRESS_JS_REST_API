const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('./db');

const app = express();
app.use(express.json());

const PORT = 5000;

//------------cross origin ke liye----------------------------------
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  next();
});


// ---------------- Root Route ----------------
app.get('/', (req, res) => {
  res.send('<h1>Express Js Running...</h1>');
});

// ---------------- Get All Menu ----------------
app.get('/menucard', async (req, res) => {
  try {
    const result = await pool.query('select menu_name,menu_price,group_name,qty_type from menu, food_group,qtymast where menu.gid=food_group.gid and menu.qid=qtymast.qid');
    res.json({ status: "200",MenuCard:result.rows});

  } catch (err) {
    console.error(err.message);
    res.json(500).json({ status: 500, message: "Server Error" });
  }
});



app.get('/menu', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM menu');
    res.json({ status: 200,message: "Menu",data: result.rows});

  } catch (err) {
    console.error(err.message);
    res.json(500).json({ status: 500, message: "Server Error" });
  }
});

// ---------------- Get Menu By ID (POST + body validation) ----------------
app.post('/menuid', [
  body('id').notEmpty().withMessage('id is required')
], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    else{
    const { id } = req.body;
    const result = await pool.query('SELECT * FROM menu WHERE mid = $1', [id]);
  

    if (result.rows.length > 0) {res.json({status: 200, message: "success", data: result.rows});

    } else {
      res.status(400).json({ status: 404, message: 'No data found' });
    
  }

  }} catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});

// ---------------- Add Menu ----------------
app.post('/addmenu', async (req, res) => {
  try {
    const { menu_name, menu_price, gid, qid } = req.body;
    const result = await pool.query(
      'INSERT INTO menu(menu_name, menu_price, gid, qid) VALUES ($1,$2,$3,$4) RETURNING *',
      [menu_name, menu_price, gid, qid]
    );
    res.status(201).json({ status: 201, message: "Succsses", data: result.rows[0] });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});

// ---------------- Update Menu ----------------



app.put('/uppmenu', [
  body('menu_name').notEmpty().withMessage('menu_name is required'),
  body('menu_price').isNumeric().withMessage('menu_price must be a number'),
  body('gid').notEmpty().withMessage('gid is required'),
  body('qid').notEmpty().withMessage('qid is required'),
  body('mid').notEmpty().withMessage('mid is required')
], async (req, res) => {
  try {
    //  Validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({status: 400,message: "Validation error", errors: errors.array() });
    }

    const { menu_name, menu_price, gid, qid, mid } = req.body;   
    const check = await pool.query('SELECT * FROM menu WHERE mid = $1', [mid]);

    if (check.rows.length>  0) {      
    const result = await pool.query('UPDATE menu SET menu_name=$1, menu_price=$2, gid=$3, qid=$4 WHERE mid=$5 RETURNING *',
      [menu_name, menu_price, gid, qid, mid]);
          res.send({ status:"200", message: 'menu updated successfully'});


    }else{
          return res.status(404).json({ status: 404, message: "Menu not found (invalid mid)"});

    }

  } catch (err) {
    console.error("Error in /uppmenu:", err.message);
    res.status(500).json({
      status: 500,
      message: 'Server Error'
    });
  }
});   



// ---------------- Delete Menu ----------------
app.delete('/delmenu', [ 
    body('id').notEmpty().withMessage('gid is required'),

], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    else{    

    const { id } = req.body;
    const result = await pool.query('select FROM menu WHERE mid = $1', [id]);

    if (result.rows.length> 0) {
      await pool.query('DELETE FROM menu WHERE mid = $1', [id]);

      return res.status(404).json({ message: 'Menu not found' });
    }

    res.json({ status: 200, message: 'Menu deleted successfully' });
  }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});

// ---------------- Food Group ----------------
app.get('/food_group', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM food_group WHERE gid != 2');
    res.json({ status: 200,foodgroup: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});


app.post('/food_groupid', [
  body('id').notEmpty().withMessage('id is required')
], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
else{
    const { id } = req.body;
    const result = await pool.query('SELECT * FROM food_group WHERE gid = $1', [id]);

    if (result.rows.length > 0) {res.json({status: 200, message: "success", data: result.rows});

    }else {
      return res.status(400).json({status: 400,message: 'No data found'  }); 
    }

  }}catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});



app.delete('/delfood_group', [ 
    body('id').notEmpty().withMessage('gid is required'),

], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    else{    

    const { id } = req.body;
    const result = await pool.query('select FROM food_group WHERE gid = $1', [id]);

    if (result.rows.length> 0) {
      await pool.query('DELETE FROM food_group WHERE gid = $1', [id]);

      res.send({status:"200" ,message: 'Delete Success' });
    }

    res.json({ status: 400, message: 'Menu not found' });
  }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});





app.put('/uppfood_group', [
  body('group_name').notEmpty().withMessage('group_name is required'),
    body('gid').notEmpty().withMessage('gid is required'),

  
], async (req, res) => {
  try {
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({status: 400,message: "Validation error", errors: errors.array() });
    }else{

    const { group_name, gid } = req.body;   
    const check = await pool.query('SELECT * FROM food_group WHERE gid = $1', [gid]);

    if (check.rows.length>  0) {      
     await pool.query('update food_group SET group_name=$1 WHERE gid=$2 RETURNING *',
      [group_name, gid ]);

    res.send({ status:"200", message: 'food_group updated successfully'});
    }else{
          res.send({ status: "400", message: "Menu not found (invalid gid)"});

    }
    }

  } catch (err) {
    console.error("Error in /uppmenu:", err.message);
    res.status(500).json({
      status: 500,
      message: 'Server Error'
    });
  }
});




app.post('/addfood_group',[ body('group_name').notEmpty().withMessage('group_name is required'),
],
   async (req, res) => {
  try {
     const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({status: 400,message: "Validation error", errors: errors.array() });
    }else{
      const { group_name } = req.body;
      const result = await pool.query(
      'INSERT INTO food_group(group_name) VALUES ($1) RETURNING *',
      [group_name]);
       res.send({ status:200, message: 'food_group add successfully'});
   }

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});

//----------------------------------qtmast-------------------------------------------------



app.get('/qtymast', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM qtymast');
    res.json({ status: 200, message: "success", data: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: "Server Error" });
  }
});





app.post('/qtymastid', [
  body('qid').notEmpty().withMessage('id is required')
], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }else{
    const { qid } = req.body;
    const result = await pool.query('SELECT * FROM qtymast WHERE qid = $1', [qid]);

    if (result.rows.length > 0) 
      {res.json({status: 200, message: "success", data: result.rows});

    }else {
      return res.status(400).json({status: 400,message: 'No data found'  }); 
    }

  }}catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});



app.post('/addqtymast',[
   body('qty_type').notEmpty().withMessage('qty_type is required'),
],
   async (req, res) => {
  try {
     const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({status: 400,message: "Validation error", errors: errors.array() });
    }else{
      const { qty_type } = req.body;
      const result = await pool.query(
      'INSERT INTO qtymast(qty_type) VALUES ($1) RETURNING *',
      [qty_type]);
       res.send({ status:200, message: 'qty_type add successfully'});}
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});


app.put('/uppqtymast', [
  body('qty_type').notEmpty().withMessage('qty_type is required'),
    body('qid').notEmpty().withMessage('qid is required'),

  
], async (req, res) => {
  try {
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({status: 400,message: "Validation error", errors: errors.array() });
    }else{

    const { qty_type, qid } = req.body;   
    const check = await pool.query('SELECT * FROM qtymast WHERE qid = $1', [qid]);

    if (check.rows.length>  0)       {      
     await pool.query('update qtymast SET qty_type=$1 WHERE qid=$2 RETURNING *',
      [qty_type, qid ]);

    res.send({ status:"200", message: 'qtymast updated successfully'});
    }else{
          res.send({ status: "400", message: "Menu not found (invalid qid)"});

    }
    }

  } catch (err) {
    console.error("Error in /uppmenu:", err.message);
    res.status(500).json({
      status: 500,
      message: 'Server Error'
    });
  }
});




app.delete('/delqtymast', [ 
    body('qid').notEmpty().withMessage('qid is required'),

], async (req, res) => {
  try {
    // validation check
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    else{    

    const { qid } = req.body;
    const result = await pool.query('select FROM qtymast WHERE qid = $1', [qid]);

    if (result.rows.length> 0) {
      await pool.query('DELETE FROM qtymast WHERE qid = $1', [qid]);

      res.send({status:"200" ,message: 'Delete Success' });
    }

    res.json({ status: 400, message: 'Menu not found' });
  }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, message: 'Server Error' });
  }
});


// ---------------- Start Server ----------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
