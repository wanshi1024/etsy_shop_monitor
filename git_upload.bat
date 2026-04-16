@echo off
:: 设置编码为 UTF-8，确保中文显示正确
chcp 65001

:: 获取当前日期，格式为 YYYY-MM-DD-HH-MM-SS
for /f "tokens=2 delims==" %%i in ('wmic os get localdatetime /value') do set datetime=%%i
set year=%datetime:~0,4%
set month=%datetime:~4,2%
set day=%datetime:~6,2%
set hour=%datetime:~8,2%
set minute=%datetime:~10,2%
set second=%datetime:~12,2%
set currentDate=%year%-%month%-%day% %hour%:%minute%:%second%

echo %currentDate%

:: 1. Git 添加、提交并推送到远程仓库，提交信息带日期
echo 正在执行 Git 操作...
git add . && git commit -m "自动提交于 %currentDate%" && git push && (
    echo Git 操作完成，准备发送 HTTP 请求通知服务器...
) || (
    echo Git 操作失败，请检查
    pause
    exit /b
)

:: 2. 发送 HTTP GET 请求通知服务器进行更新
set URL=http://175.178.234.141/gitpull
curl %URL% && (
    echo 请求成功
) || (
    echo 请求失败
)

:: 恢复原来的编码
chcp 936

 && exit
