const express=require('express')
const app=express()
const Port=300;
app.get('/',(req,res)=>{
    res.send('Hellow word!')
})
app.get('/api',(req,res)=>{
   res.send('{shakera:"khan"}')
})
app.listen(Port,()=>{
    console.log('Exapmle app listening on port ${port}')

})