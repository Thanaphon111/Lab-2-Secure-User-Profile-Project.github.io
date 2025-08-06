// Simulated database for demonstration
const mockUsers = [
    { id: 1, username: 'admin', password: 'admin1234' },
    { id: 2, username: 'user', password: 'password1234' },
    { id: 3, username: 'test', password: 'test1234' }
];

// Simulated vulnerable query execution
function executeQuery(query) {
    console.log('กำลังรันคิวรีที่เสี่ยงต่อช่องโหว่:', query);
    
    // จำลองช่องโหว่ SQL Injection
    if (query.includes("' OR '1'='1")) {
        return {
            success: true,
            message: '⚠️ มีช่องโหว่: SQL Injection สำเร็จ!',
            data: mockUsers, // คืนค่าผู้ใช้ทั้งหมดเนื่องจากการโจมตี
            query: query,
            vulnerability: 'ตรวจพบ SQL Injection - ข้อมูลผู้ใช้ทั้งหมดถูกเปิดเผย!'
        };
    }
    
    // การประมวลผลคิวรีปกติ (แบบง่าย)
    const usernameMatch = query.match(/username = '([^']+)'/);
    const passwordMatch = query.match(/password = '([^']+)'/);
    
    if (usernameMatch && passwordMatch) {
        const username = usernameMatch[1];
        const password = passwordMatch[1];
        
        const user = mockUsers.find(u => u.username === username && u.password === password);
        
        if (user) {
            return {
                success: true,
                message: '✅ เข้าสู่ระบบสำเร็จ',
                data: { id: user.id, username: user.username },
                query: query
            };
        }
    }
    
    return {
        success: false,
        message: '❌ เข้าสู่ระบบไม่สำเร็จ - ข้อมูลไม่ถูกต้อง',
        query: query
    };
}

// Simulated secure query execution
function executeSecureQuery(query, parameters) {
    console.log('กำลังรันคิวรีที่ปลอดภัย:', query);
    console.log('พารามิเตอร์:', parameters);
    
    // จำลองคิวรีแบบ Parameterized (ปลอดภัยจาก SQL Injection)
    const [username, password] = parameters;
    
    const user = mockUsers.find(u => u.username === username && u.password === password);
    
    if (user) {
        return {
            success: true,
            message: '✅ เข้าสู่ระบบสำเร็จ (ปลอดภัย)',
            data: { id: user.id, username: user.username },
            query: query,
            parameters: parameters,
            security: 'คิวรีแบบ Parameterized ป้องกัน SQL Injection'
        };
    } else {
        return {
            success: false,
            message: '❌ เข้าสู่ระบบไม่สำเร็จ - ข้อมูลไม่ถูกต้อง (ปลอดภัย)',
            query: query,
            parameters: parameters,
            security: 'คิวรีแบบ Parameterized ป้องกัน SQL Injection'
        };
    }
}

// DOM elements
const vulnerableBtn = document.getElementById('vulnerableBtn');
const secureBtn = document.getElementById('secureBtn');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const resultArea = document.getElementById('result');

// Vulnerable query handler
vulnerableBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (!username || !password) {
        showResult('โปรดระบุชื่อผู้ใช้และรหัสผ่าน', 'error');
        return;
    }
    
    // จำลองการสร้างคิวรีที่มีช่องโหว่
    const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
    
    const result = executeQuery(query);
    displayResult(result, 'vulnerable');
});

// Secure query handler
secureBtn.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (!username || !password) {
        showResult('โปรดระบุชื่อผู้ใช้และรหัสผ่าน', 'error');
        return;
    }
    
    // จำลองคิวรีแบบ Parameterized ที่ปลอดภัย
    const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
    const parameters = [username, password];
    
    const result = executeSecureQuery(query, parameters);
    displayResult(result, 'secure');
});

// Display result function
function displayResult(result, type) {
    let resultHtml = '';
    
    if (type === 'vulnerable') {
        resultHtml += '<div class="result-header">🔴 ผลลัพธ์ของคิวรีที่มีช่องโหว่:</div>\n\n';
    } else {
        resultHtml += '<div class="result-header">🟢 ผลลัพธ์ของคิวรีที่ปลอดภัย:</div>\n\n';
    }
    
    resultHtml += `คิวรี: ${result.query}\n\n`;
    
    if (result.parameters) {
        resultHtml += `พารามิเตอร์: [${result.parameters.join(', ')}]\n\n`;
    }
    
    resultHtml += `สถานะ: ${result.message}\n\n`;
    
    if (result.vulnerability) {
        resultHtml += `⚠️ ช่องโหว่: ${result.vulnerability}\n\n`;
    }
    
    if (result.security) {
        resultHtml += `🛡️ ความปลอดภัย: ${result.security}\n\n`;
    }
    
    if (result.data) {
        if (Array.isArray(result.data)) {
            resultHtml += 'ข้อมูลที่ถูกส่งกลับ:\n';
            result.data.forEach(user => {
                resultHtml += `- ID: ${user.id}, ชื่อผู้ใช้: ${user.username}, รหัสผ่าน: ${user.password}\n`;
            });
        } else {
            resultHtml += `ข้อมูล: ${JSON.stringify(result.data, null, 2)}\n`;
        }
    }
    
    showResult(resultHtml, result.success ? 'success' : 'error');
}

// Show result in the result area
function showResult(message, type) {
    resultArea.innerHTML = message.replace(/\n/g, '<br>');
    resultArea.className = `result-area ${type}`;
}

// Add some helpful examples
document.addEventListener('DOMContentLoaded', () => {
    // Add click handlers for example inputs
    usernameInput.addEventListener('focus', () => {
        if (!usernameInput.value) {
            usernameInput.placeholder = "(ลอง: admin' OR '1'='1' --)";
        }
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === '1') {
            e.preventDefault();
            vulnerableBtn.click();
        } else if (e.ctrlKey && e.key === '2') {
            e.preventDefault();
            secureBtn.click();
        }
    });
    
    // Show initial instructions
    showResult(`ยินดีต้อนรับสู่แล็บการป้องกัน SQL Injection!

คำแนะนำ:
1. ป้อนชื่อผู้ใช้และรหัสผ่าน
2. คลิก "คิวรีที่มีช่องโหว่" เพื่อดูการโจมตี SQL Injection
3. คลิก "คิวรีที่ปลอดภัย" เพื่อดูว่าคิวรีแบบ Parameterized ป้องกันการโจมตีได้อย่างไร

ลองใช้ SQL injection: admin' OR '1'='1' --

ทางลัดคีย์บอร์ด:
- Ctrl+1: คิวรีที่มีช่องโหว่
- Ctrl+2: คิวรีที่ปลอดภัย`, 'info');
});