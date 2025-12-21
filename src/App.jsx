import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Coffee, Clock, X, Trash2, 
  Upload, FileJson, Plane, Minus, Plus, 
  User, Settings, LogOut, Shield, Info, Lock, Eye, HelpCircle, KeyRound
} from 'lucide-react';

// --- 节日计算工具 ---
const getHoliday = (year, month, day) => {
  if (!day) return '';
  const m = month + 1;
  const d = day;
  const dateStr = `${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
  const fullDateStr = `${year}-${dateStr}`;
  const solarHolidays = { '01-01': '元旦', '02-14': '情人节', '03-08': '妇女节', '03-12': '植树节', '04-01': '愚人节', '05-01': '劳动节', '05-04': '青年节', '06-01': '儿童节', '07-01': '建党节', '08-01': '建军节', '09-10': '教师节', '10-01': '国庆节', '12-24': '平安夜', '12-25': '圣诞节' };
  const lunarHolidays = {
    '2024-01-18': '腊八', '2024-02-02': '小年', '2024-02-09': '除夕', '2024-02-10': '春节', '2024-02-14': '破五', '2024-02-24': '元宵节', '2024-03-11': '龙抬头', '2024-04-04': '清明', '2024-06-10': '端午', '2024-08-10': '七夕', '2024-08-18': '中元节', '2024-09-17': '中秋', '2024-10-11': '重阳节', '2024-12-21': '冬至',
    '2025-01-07': '腊八', '2025-01-22': '小年', '2025-01-28': '除夕', '2025-01-29': '春节', '2025-02-02': '破五', '2025-02-12': '元宵节', '2025-03-01': '龙抬头', '2025-04-04': '清明', '2025-05-31': '端午', '2025-08-29': '七夕', '2025-09-06': '中元节', '2025-10-06': '中秋', '2025-10-29': '重阳节', '2025-12-21': '冬至',
    '2026-01-26': '腊八', '2026-02-10': '小年', '2026-02-16': '除夕', '2026-02-17': '春节', '2026-02-21': '破五', '2026-03-03': '元宵节', '2026-03-20': '龙抬头', '2026-04-05': '清明', '2026-06-19': '端午', '2026-08-19': '七夕', '2026-08-27': '中元节', '2026-09-25': '中秋', '2026-10-18': '重阳节', '2026-12-22': '冬至',
  };
  return lunarHolidays[fullDateStr] || solarHolidays[dateStr];
};

export default function App() {
  // --- 用户状态 ---
  const [currentUser, setCurrentUser] = useState(null);
  
  // 安全加载用户列表
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('ot_users');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : []; 
    } catch { return []; }
  });
  
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [recoveryUser, setRecoveryUser] = useState(null); // 正在找回密码的用户
  
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('ot_remember_pass') === 'true';
  });

  // 认证表单初始化
  const [authForm, setAuthForm] = useState(() => {
    const lastUser = localStorage.getItem('ot_last_user');
    const shouldRemember = localStorage.getItem('ot_remember_pass') === 'true';
    let initialForm = { 
      username: lastUser || '', 
      password: '', 
      newPassword: '', 
      currentPassword: '',
      securityQuestion: '',
      securityAnswer: '',
      recoveryAnswer: ''
    };
    
    if (lastUser && shouldRemember) {
      try {
        const savedUsers = JSON.parse(localStorage.getItem('ot_users') || '[]');
        const found = savedUsers.find(u => u.username === lastUser);
        if (found) {
          initialForm.password = found.password;
        }
      } catch (e) {}
    }
    return initialForm;
  });
  
  const [authError, setAuthError] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  // --- 日历状态 ---
  const [currentDate, setCurrentDate] = useState(new Date());
  // 强制初始化为空对象
  const [records, setRecords] = useState({}); 

  // --- UI 状态 ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [inputHours, setInputHours] = useState('');

  const calendarRef = useRef(null);
  const windowRef = useRef(null);
  const fileInputRef = useRef(null);

  // 初始化
  useEffect(() => {
    document.title = "打卡日历 v2.0.1";
    const lastUser = localStorage.getItem('ot_last_user');
    
    if (lastUser && lastUser !== 'guest_mode_user') {
      const savedUsers = JSON.parse(localStorage.getItem('ot_users') || '[]');
      if (Array.isArray(savedUsers)) {
        const found = savedUsers.find(u => u.username === lastUser);
        if (found) {
          setAuthForm(prev => ({
            ...prev,
            username: lastUser,
            password: (localStorage.getItem('ot_remember_pass') === 'true') ? found.password : ''
          }));
          if (found.autoLogin) {
            handleLoginSuccess(found);
          }
        }
      }
    }
  }, []);

  // 监听保存
  useEffect(() => {
    if (Array.isArray(users)) {
      localStorage.setItem('ot_users', JSON.stringify(users));
    }
  }, [users]);

  useEffect(() => {
    if (currentUser && records && typeof records === 'object') {
      const storageKey = currentUser.isGuest ? 'ot_records_guest' : `ot_records_${currentUser.username}`;
      localStorage.setItem(storageKey, JSON.stringify(records));
    }
  }, [records, currentUser]);

  // --- 认证逻辑 ---
  const handleLoginSuccess = (user) => {
    setAuthError('');
    let userRecords = {};
    try {
      const storageKey = user.isGuest ? 'ot_records_guest' : `ot_records_${user.username}`;
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        if (parsedData && typeof parsedData === 'object' && !Array.isArray(parsedData)) {
          userRecords = parsedData;
        }
      }
    } catch (e) {
      console.error("Data load error", e);
    }
    
    setRecords(userRecords);
    setCurrentUser(user);
    
    if (user.isGuest) {
      localStorage.setItem('ot_last_user', 'guest_mode_user');
    } else {
      localStorage.setItem('ot_last_user', user.username);
      localStorage.setItem('ot_remember_pass', rememberMe);
      // 登录成功后，清空密码相关的表单项，保留用户名
      setAuthForm(prev => ({ 
        ...prev, 
        password: rememberMe ? prev.password : '', 
        newPassword: '', 
        currentPassword: '',
        securityQuestion: '',
        securityAnswer: '',
        recoveryAnswer: ''
      }));
    }
  };

  const onLogin = () => {
    const user = users.find(u => u.username === authForm.username && u.password === authForm.password);
    if (user) {
      handleLoginSuccess(user);
    } else {
      setAuthError('用户名或密码错误');
    }
  };

  const onRegister = () => {
    if (!authForm.username || !authForm.password) return setAuthError('请输入完整信息');
    if (authForm.password.length < 3) return setAuthError('密码至少3位字符');
    if (!authForm.securityQuestion || !authForm.securityAnswer) return setAuthError('请设置密保问题以便找回密码');
    if (users.find(u => u.username === authForm.username)) return setAuthError('用户名已存在');

    const newUser = { 
      username: authForm.username, 
      password: authForm.password, 
      autoLogin: false,
      securityQuestion: authForm.securityQuestion,
      securityAnswer: authForm.securityAnswer
    };
    const newUsersList = [...users, newUser];
    setUsers(newUsersList);
    handleLoginSuccess(newUser);
  };

  // 找回密码：查找用户
  const onLookupUser = () => {
    const user = users.find(u => u.username === authForm.username);
    if (!user) {
      setAuthError('用户不存在');
      return;
    }
    if (user.isGuest) {
      setAuthError('访客模式无需密码');
      return;
    }
    if (!user.securityQuestion) {
      setAuthError('该账号未设置密保，无法找回'); 
      return;
    }
    setRecoveryUser(user);
    setAuthError('');
  };

  // 找回密码：验证并重置
  const onResetPassword = () => {
    if (authForm.recoveryAnswer !== recoveryUser.securityAnswer) {
      setAuthError('密保答案错误');
      return;
    }
    if (!authForm.newPassword || authForm.newPassword.length < 3) {
      setAuthError('新密码至少3位');
      return;
    }
    
    const updatedUsers = users.map(u => 
      u.username === recoveryUser.username ? { ...u, password: authForm.newPassword } : u
    );
    setUsers(updatedUsers);
    
    alert('密码重置成功，请使用新密码登录');
    setAuthMode('login');
    setRecoveryUser(null);
    setAuthForm(prev => ({ 
      ...prev, 
      password: '', 
      newPassword: '', 
      recoveryAnswer: '',
      securityAnswer: '',
      securityQuestion: ''
    }));
  };

  const onGuestLogin = () => {
    const guestUser = { username: '访客模式', isGuest: true };
    handleLoginSuccess(guestUser);
  };

  const onLogout = () => {
    setCurrentUser(null);
    setRecords({});
    setIsSettingsOpen(false);
    setAuthMode('login');
    setPasswordMsg('');
    setRecoveryUser(null);
    setAuthForm(prev => ({ 
      ...prev, 
      password: '', 
      newPassword: '', 
      currentPassword: '',
      securityQuestion: '',
      securityAnswer: '',
      recoveryAnswer: ''
    }));

    if (localStorage.getItem('ot_last_user') === 'guest_mode_user') {
      localStorage.removeItem('ot_last_user');
      setAuthForm({ username: '', password: '', newPassword: '', currentPassword: '', securityQuestion: '', securityAnswer: '', recoveryAnswer: '' });
    }
  };

  const toggleAutoLogin = () => {
    if (currentUser.isGuest) return;
    const updatedUsers = users.map(u => 
      u.username === currentUser.username ? { ...u, autoLogin: !u.autoLogin } : u
    );
    setUsers(updatedUsers);
    setCurrentUser({ ...currentUser, autoLogin: !currentUser.autoLogin });
  };

  const onChangePassword = () => {
    if (currentUser.isGuest) return alert("访客无法修改密码");
    
    if (authForm.currentPassword !== currentUser.password) {
      alert("当前密码错误，无法修改");
      return;
    }

    if (!authForm.newPassword || authForm.newPassword.length < 3) {
      alert("新密码至少需要3位字符");
      return;
    }

    const updatedUsers = users.map(u => 
      u.username === currentUser.username ? { ...u, password: authForm.newPassword } : u
    );
    setUsers(updatedUsers);
    setCurrentUser({ ...currentUser, password: authForm.newPassword });
    setPasswordMsg("修改成功！5秒后自动退出登录...");
    setAuthForm({ ...authForm, newPassword: '', currentPassword: '' });

    setTimeout(() => {
        onLogout();
        setPasswordMsg('');
    }, 5000);
  };

  // --- 业务逻辑 ---
  const handleDateClick = (day) => {
    const m = currentDate.getMonth() + 1;
    const dateKey = `${currentDate.getFullYear()}-${m.toString().padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateStr(dateKey);
    
    const record = records ? records[dateKey] : null;
    if (record && (record.type === 'overtime' || record.type === 'leave' || (record.type === 'rest' && record.hours > 0))) {
      setInputHours(record.hours.toString());
    } else {
      setInputHours('');
    }
    setIsModalOpen(true);
  };

  const handleDateContextMenu = (e) => {
    e.preventDefault();
  };

  const saveRecord = (type) => {
    let hours = parseFloat(inputHours);
    if (isNaN(hours) || hours < 0) hours = 0;

    setRecords(prev => {
      const newRecords = { ...(prev || {}) };
      const currentRecord = newRecords[selectedDateStr];
      
      if (type === 'rest') {
         newRecords[selectedDateStr] = { type: 'rest', hours: hours };
      } else if (type === 'overtime') {
         if (currentRecord && currentRecord.type === 'rest' && hours > 0) {
             newRecords[selectedDateStr] = { type: 'rest', hours: hours };
         } else if (hours > 0) {
             newRecords[selectedDateStr] = { type: 'overtime', hours: hours };
         }
      } else {
         if (hours > 0) newRecords[selectedDateStr] = { type: type, hours: hours };
      }
      return newRecords;
    });
    setIsModalOpen(false);
  };

  const deleteRecord = () => {
    setRecords(prev => { const n = { ...prev }; delete n[selectedDateStr]; return n; });
    setIsModalOpen(false);
  };

  const adjustHours = (delta) => {
    let val = parseFloat(inputHours) || 0;
    val = Math.max(0, val + delta);
    setInputHours(parseFloat(val.toFixed(1)).toString());
  };

  const handleBackupData = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Backup_${currentUser.username}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRestoreData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (typeof importedData === 'object' && importedData !== null) {
          if (window.confirm("确认导入？这将覆盖当前记录。")) {
            setRecords(prev => ({ ...prev, ...importedData }));
            alert("导入成功");
          }
        } else { alert("文件格式错误"); }
      } catch { alert("解析失败"); }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const calculateStats = () => {
    let stats = { totalOvertime: 0, totalLeave: 0, restDays: 0 };
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= daysInMonth; d++) {
      const k = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const r = records ? records[k] : null;
      if (r) {
        const hours = Number(r.hours) || 0;
        if (r.type === 'overtime') stats.totalOvertime += hours;
        if (r.type === 'leave') stats.totalLeave += hours;
        if (r.type === 'rest') {
          stats.restDays += 1;
          if (hours > 0) stats.totalOvertime += hours;
        }
      }
    }
    return stats;
  };
  const stats = calculateStats();

  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const totalSlots = 42;
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const blanks = Array(firstDay).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const allCells = [...blanks, ...days, ...Array(Math.max(0, totalSlots - blanks.length - days.length)).fill(null)];

  // --- 登录/注册/找回密码 界面 ---
  if (!currentUser) {
    return (
      <div className="h-screen w-screen bg-gray-100 flex items-center justify-center font-sans text-gray-800 relative">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-96 border border-gray-200 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex justify-center mb-6">
             <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                <img src="icon.ico" className="w-12 h-12 object-contain" alt="Logo" onError={(e)=>e.target.style.display='none'} />
             </div>
          </div>
          
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            {authMode === 'login' && '欢迎回来'}
            {authMode === 'register' && '注册新用户'}
            {authMode === 'forgot' && '找回密码'}
          </h2>

          <div className="space-y-4">
            {/* 用户名 (通用) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
              <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={authForm.username} 
                onChange={e => setAuthForm({...authForm, username: e.target.value})} 
                disabled={authMode === 'forgot' && recoveryUser !== null} 
              />
            </div>

            {/* 登录/注册模式：密码框 */}
            {(authMode === 'login' || authMode === 'register') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码 {authMode === 'register' && '(至少3位)'}</label>
                <input type="password" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
              </div>
            )}

            {/* 注册模式：密保设置 */}
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密保问题 (用于找回密码)</label>
                  <input type="text" placeholder="例如：我的小学叫什么？" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={authForm.securityQuestion} onChange={e => setAuthForm({...authForm, securityQuestion: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密保答案</label>
                  <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={authForm.securityAnswer} onChange={e => setAuthForm({...authForm, securityAnswer: e.target.value})} />
                </div>
              </>
            )}

            {/* 找回密码模式 */}
            {authMode === 'forgot' && (
              <>
                {!recoveryUser ? (
                  <button onClick={onLookupUser} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">下一步</button>
                ) : (
                  <>
                    <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800 border border-blue-100 flex gap-2">
                       <HelpCircle size={16} className="shrink-0 mt-0.5" />
                       <div>
                         <p className="font-bold">密保问题：</p>
                         <p>{recoveryUser.securityQuestion}</p>
                       </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">请输入答案</label>
                      <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={authForm.recoveryAnswer} onChange={e => setAuthForm({...authForm, recoveryAnswer: e.target.value})} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">设置新密码 (至少3位)</label>
                      <input type="password" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={authForm.newPassword} onChange={e => setAuthForm({...authForm, newPassword: e.target.value})} />
                    </div>
                  </>
                )}
              </>
            )}
            
            {/* 登录模式：记住密码与忘记密码 */}
            {authMode === 'login' && (
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center">
                  <input id="remember-me" type="checkbox" className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                  <label htmlFor="remember-me" className="ml-2 text-gray-600 cursor-pointer">记住密码</label>
                </div>
                <button onClick={() => {setAuthMode('forgot'); setAuthError(''); setRecoveryUser(null);}} className="text-blue-600 hover:underline">
                  忘记密码？
                </button>
              </div>
            )}

            {authError && <div className="text-red-500 text-sm text-center animate-in fade-in">{authError}</div>}
            
            {/* 提交按钮 */}
            {(authMode === 'login' || authMode === 'register') && (
              <button onClick={authMode === 'login' ? onLogin : onRegister} className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                {authMode === 'login' ? '登 录' : '注 册'}
              </button>
            )}
            {authMode === 'forgot' && recoveryUser && (
              <button onClick={onResetPassword} className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-colors shadow-lg shadow-green-200">
                重置密码
              </button>
            )}
            
            {/* 底部切换链接 */}
            <div className="text-center text-sm text-gray-500 mt-4">
              {authMode === 'login' && (
                <>
                  还没有账号？ 
                  <button onClick={() => {setAuthMode('register'); setAuthError('');}} className="text-blue-600 font-bold hover:underline ml-1">立即注册</button>
                </>
              )}
              {(authMode === 'register' || authMode === 'forgot') && (
                <button onClick={() => {setAuthMode('login'); setAuthError(''); setRecoveryUser(null);}} className="text-gray-600 font-bold hover:underline">
                  &larr; 返回登录
                </button>
              )}
            </div>
          </div>
        </div>
        
        {authMode === 'login' && (
          <button onClick={onGuestLogin} className="absolute bottom-8 right-8 flex items-center gap-2 text-gray-500 hover:text-blue-600 bg-white px-4 py-2 rounded-full shadow-md border border-gray-100 transition-all hover:shadow-lg">
            <Eye size={18} /><span className="font-bold text-sm">访客模式</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div ref={windowRef} className="h-screen w-screen bg-gray-100 flex items-center justify-center p-4 overflow-hidden font-sans text-gray-800">
      <div className="max-w-5xl w-full h-full flex flex-col gap-4">
        {/* Header */}
        <div className="flex-shrink-0 flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-white rounded-xl shadow-lg shadow-blue-100 flex items-center justify-center border border-gray-100 p-1">
              <img src="icon.ico" className="w-full h-full object-contain" alt="Logo" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-800 tracking-tight">打卡日历</h1>                
              </div>
              <p className="text-xs text-gray-500 font-medium">Work Life Balance</p>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-base font-bold border ml-4 ${currentUser.isGuest ? 'bg-gray-100 text-gray-500 border-gray-200' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                    {currentUser.isGuest ? <Eye size={18} /> : <User size={18} />}
                    <span>{currentUser.username}</span>
                </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
             <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-1.5 hover:bg-white hover:shadow rounded-md transition-all text-gray-600"><ChevronLeft size={18} /></button>
                <span className="w-28 text-center font-bold text-base text-gray-700">{currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月</span>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-1.5 hover:bg-white hover:shadow rounded-md transition-all text-gray-600"><ChevronRight size={18} /></button>
             </div>
             <div className="flex items-center gap-2">
               <button onClick={() => setCurrentDate(new Date())} className="text-xs font-semibold text-blue-600 bg-gray-100 hover:bg-white hover:shadow px-3 py-2 rounded-lg transition-all whitespace-nowrap">今天</button>
               <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-gray-600 bg-gray-100 hover:bg-white hover:text-blue-600 hover:shadow rounded-lg transition-all" title="设置"><Settings size={20} /></button>
             </div>
          </div>
        </div>

        {/* Calendar Body */}
        <div ref={calendarRef} className="flex-1 flex flex-col min-h-0 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="flex-shrink-0 grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {weekDays.map(d => <div key={d} className="py-3 text-center text-xs font-semibold text-gray-500">{d}</div>)}
          </div>
          <div className="flex-1 grid grid-cols-7 grid-rows-6 bg-white">
            {allCells.map((day, index) => {
              if (index === totalSlots - 1) {
                return (
                  <div key={`info-cell-${index}`} className="border border-gray-100 p-2 flex flex-col justify-center items-center relative bg-gray-50/50 overflow-hidden">
                  </div>
                );
              }
              if (!day) return <div key={`b-${index}`} className="bg-gray-50/50 border border-gray-100"></div>;
              
              const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const record = records?.[dateKey];
              const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
              const holiday = getHoliday(currentDate.getFullYear(), currentDate.getMonth(), day);

              return (
                <div key={dateKey} onClick={() => handleDateClick(day)} onContextMenu={handleDateContextMenu}
                  className={`border border-gray-100 p-2 relative transition-all duration-200 cursor-pointer group hover:bg-blue-50 hover:shadow-inner select-none flex flex-col items-start ${isToday ? 'bg-blue-50/50' : 'bg-white'}`}>
                  <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full flex-shrink-0 ${isToday ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700'}`}>{day}</span>
                  <div className="mt-1 flex flex-col gap-1 w-full overflow-hidden">
                    {record?.type === 'overtime' && <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"><Clock size={12}/><span className="leading-none">+{record.hours}h</span></div>}
                    {record?.type === 'leave' && <div className="flex items-center gap-1 bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"><Plane size={12}/><span className="leading-none">假 {record.hours}h</span></div>}
                    {record?.type === 'rest' && <>
                      <div className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"><Coffee size={12}/><span className="leading-none">休息</span></div>
                      {record.hours > 0 && <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"><Clock size={12}/><span className="leading-none">+{record.hours}h</span></div>}
                    </>}
                  </div>
                  {holiday && <span className="absolute bottom-1 right-2 text-[10px] text-gray-400 opacity-80 pointer-events-none">{holiday}</span>}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex-shrink-0 bg-gray-50 px-6 py-4 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-8">
              <div className="w-10 h-10 bg-white border border-gray-100 rounded-xl flex flex-col items-center justify-center text-[10px] font-bold text-gray-600 leading-tight shadow-sm"><span>本月</span><span>统计</span></div>
              <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center"><Clock size={16}/></div><div><p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">加班</p><p className="text-lg font-bold text-gray-800 leading-none">{stats.totalOvertime} <span className="text-xs text-gray-500 font-normal">小时</span></p></div></div>
              <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center"><Plane size={16}/></div><div><p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">请假</p><p className="text-lg font-bold text-gray-800 leading-none">{stats.totalLeave} <span className="text-xs text-gray-500 font-normal">小时</span></p></div></div>
              <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center"><Coffee size={16}/></div><div><p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">休息</p><p className="text-lg font-bold text-gray-800 leading-none">{stats.restDays} <span className="text-xs text-gray-500 font-normal">天</span></p></div></div>
            </div>
            <div className="flex flex-col items-end gap-1">
               <div className="text-[10px] text-gray-400 italic">点击日期丨进行录入</div>
            </div>
          </div>
        </div>
      </div>

      {/* Input Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3"><span className="w-1.5 h-6 rounded-full bg-blue-600"></span><h3 className="text-lg font-bold text-gray-800">{selectedDateStr} 记录</h3></div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                    <input type="number" step="0.5" autoFocus value={inputHours} onChange={(e) => setInputHours(e.target.value)} placeholder="时长" className="w-full pl-3 pr-2 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-lg [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">h</span>
                </div>
                <div className="flex flex-col gap-1">
                    <button onClick={() => adjustHours(0.5)} className="w-10 p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 flex justify-center"><Plus size={14}/></button>
                    <button onClick={() => adjustHours(-0.5)} className="w-10 p-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 flex justify-center"><Minus size={14}/></button>
                </div>
                <button onClick={deleteRecord} className="p-3 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg border border-red-100"><Trash2 size={20}/></button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <button onClick={() => saveRecord('overtime')} className="flex flex-col items-center justify-center gap-1 py-3 bg-orange-50 text-orange-600 hover:bg-orange-100 rounded-xl font-bold border border-orange-200"><Clock size={20}/>加班</button>
                <button onClick={() => saveRecord('leave')} className="flex flex-col items-center justify-center gap-1 py-3 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-xl font-bold border border-purple-200"><Plane size={20}/>请假</button>
                <button onClick={() => saveRecord('rest')} className="flex flex-col items-center justify-center gap-1 py-3 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl font-bold border border-emerald-200"><Coffee size={20}/>休息</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Settings size={18}/> 设置</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
            </div>
            <div className="p-2">
              {currentUser.isGuest ? (
                <div className="px-4 py-6 text-center text-gray-500">
                  <p className="mb-2">您当前处于访客模式</p>
                  <p className="text-xs">部分功能（如自动登录、修改密码）不可用</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <button onClick={handleBackupData} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 rounded-xl transition-colors text-gray-700">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileJson size={18}/></div>
                    <div className="flex-1"><div className="font-bold text-sm">备份数据</div><div className="text-xs text-gray-400">导出当前用户记录</div></div>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 rounded-xl transition-colors text-gray-700">
                    <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Upload size={18}/></div>
                    <div className="flex-1"><div className="font-bold text-sm">恢复数据</div><div className="text-xs text-gray-400">导入并合并记录</div></div>
                    <input type="file" ref={fileInputRef} onChange={handleRestoreData} accept=".json" className="hidden" />
                  </button>
                  <button onClick={toggleAutoLogin} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 rounded-xl transition-colors text-gray-700">
                    <div className={`p-2 rounded-lg ${currentUser.autoLogin ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-400'}`}><Shield size={18}/></div>
                    <div className="flex-1"><div className="font-bold text-sm">免密登录</div><div className="text-xs text-gray-400">{currentUser.autoLogin ? '已开启' : '已关闭'}</div></div>
                    <div className={`w-8 h-4 rounded-full relative transition-colors ${currentUser.autoLogin ? 'bg-purple-500' : 'bg-gray-300'}`}>
                      <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform ${currentUser.autoLogin ? 'translate-x-4' : ''}`}></div>
                    </div>
                  </button>
                  <div className="px-4 py-2">
                     <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">账户安全</div>
                     <div className="space-y-2">
                       <input type="password" placeholder="当前密码" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500"
                          value={authForm.currentPassword} onChange={e => setAuthForm({...authForm, currentPassword: e.target.value})} />
                       <div className="flex gap-2">
                         <input type="password" placeholder="新密码 (至少3位)" className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500"
                            value={authForm.newPassword} onChange={e => setAuthForm({...authForm, newPassword: e.target.value})} />
                         <button onClick={onChangePassword} className="px-3 py-2 bg-gray-800 text-white rounded-lg text-sm font-bold hover:bg-gray-700">修改</button>
                       </div>
                       {passwordMsg && <div className="text-xs text-emerald-600 font-bold mt-1 text-center animate-in fade-in slide-in-from-top-1">{passwordMsg}</div>}
                     </div>
                  </div>
                </div>
              )}
            </div>
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
               <div className="text-xs text-gray-400 flex items-center gap-1">
                 <Info size={12}/> v2.0.1
                 <span className="ml-2 opacity-60">by：伯符yoy</span>
               </div>
               <button onClick={onLogout} className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors">
                 <LogOut size={16}/> 退出登录
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}