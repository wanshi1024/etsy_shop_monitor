const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.static('public')); // 托管 CSS 等静态资源
app.use(bodyParser.json({ limit: '20mb' }));

// 临时存储文件夹
const STORAGE_DIR = path.join(__dirname, 'storage');
if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR);

// 1. 接收油猴脚本传来的 HTML 片段
app.post('/api/collect', (req, res) => {
    const { type, shopName, data } = req.body;
    
    // 我们按店铺名和类型保存文件，例如：MyStore_dashboard.html
    const fileName = `${shopName}_${type}.html`;
    const filePath = path.join(STORAGE_DIR, fileName);

    // 如果是数组（Dashboard 情况），我们合并成一个字符串
    const content = Array.isArray(data) ? data.join('<hr>') : data;

    fs.writeFile(filePath, content, (err) => {
        if (err) return res.status(500).send("保存失败");
        console.log(`[${new Date().toLocaleTimeString()}] 已更新: ${fileName}`);
        res.send({ status: "success" });
    });
});

// 2. 访问展示页面 (例如: http://localhost:3000/view/MyStore/dashboard)
app.get('/view/:shop/:type', (req, res) => {
    const { shop, type } = req.params;
    const fragmentPath = path.join(STORAGE_DIR, `${shop}_${type}.html`);
    const templatePath = path.join(__dirname, 'index.html');

    if (!fs.existsSync(fragmentPath)) {
        return res.status(404).send("尚未采集到该店铺数据");
    }

    // 读取主壳文件和采集到的片段
    const template = fs.readFileSync(templatePath, 'utf8');
    const fragment = fs.readFileSync(fragmentPath, 'utf8');

    // 将片段插入到 #app 节点中
    const finalHtml = template.replace(
        '<div id="app"></div>', 
        `<div id="app">${fragment}</div>`
    );

    res.send(finalHtml);
});



app.get('/', (req, res) => {
    res.send('Etsy Monitor Server is running. Use /view/:shop/:type to view collected data.');
});
app.listen(3000, () => console.log('服务运行在 http://localhost:3000'));