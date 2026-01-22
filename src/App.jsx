import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, ChevronRight, Coffee, Clock, X, Trash2, 
  Upload, FileJson, Plane, Minus, Plus, 
  User, Settings, LogOut, Shield, Info, Lock, Eye, HelpCircle, KeyRound, Calendar
} from 'lucide-react';

// --- 节日和农历计算工具 ---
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
    '2027-01-14': '腊八', '2027-01-29': '小年', '2027-02-05': '除夕', '2027-02-06': '春节', '2027-02-10': '破五', '2027-02-20': '元宵节', '2027-03-01': '龙抬头', '2027-04-05': '清明', '2027-06-09': '端午', '2027-08-07': '七夕', '2027-08-15': '中元节', '2027-09-06': '中秋', '2027-10-01': '重阳节', '2027-12-22': '冬至',
    '2028-02-03': '腊八', '2028-02-17': '小年', '2028-02-24': '除夕', '2028-02-25': '春节', '2028-03-01': '破五', '2028-03-11': '元宵节', '2028-03-20': '龙抬头', '2028-04-04': '清明', '2028-05-28': '端午', '2028-08-25': '七夕', '2028-09-02': '中元节', '2028-09-22': '中秋', '2028-10-19': '重阳节', '2028-12-21': '冬至',
    '2029-01-22': '腊八', '2029-02-06': '小年', '2029-02-12': '除夕', '2029-02-13': '春节', '2029-02-17': '破五', '2029-02-27': '元宵节', '2029-03-09': '龙抬头', '2029-04-05': '清明', '2029-06-16': '端午', '2029-08-14': '七夕', '2029-08-22': '中元节', '2029-09-12': '中秋', '2029-10-09': '重阳节', '2029-12-22': '冬至',
    '2030-01-10': '腊八', '2030-01-25': '小年', '2030-02-02': '除夕', '2030-02-03': '春节', '2030-02-07': '破五', '2030-02-17': '元宵节', '2030-02-27': '龙抬头', '2030-04-05': '清明', '2030-06-05': '端午', '2030-08-03': '七夕', '2030-08-11': '中元节', '2030-08-31': '中秋', '2030-10-28': '重阳节', '2030-12-22': '冬至',
  };
  return lunarHolidays[fullDateStr] || solarHolidays[dateStr];
};

// 农历月份和日期名称
const lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

// 简化的农历转换（使用基准日期计算）
const getLunarDate = (year, month, day) => {
  // 使用2024年春节（2月10日，农历正月初一）作为基准
  const baseDate = new Date(2024, 1, 10); // 2024-02-10
  const targetDate = new Date(year, month, day);
  const diffDays = Math.floor((targetDate - baseDate) / (1000 * 60 * 60 * 24));

  // 农历平均每月约29.53天
  const lunarMonth = Math.floor(diffDays / 29.53);
  const lunarDay = Math.floor(diffDays % 29.53) + 1;

  // 计算农历年份（从2024年开始）
  const lunarYear = 2024 + Math.floor(lunarMonth / 12);
  const lunarMonthInYear = lunarMonth % 12;

  // 调整农历日
  const adjustedLunarDay = Math.min(lunarDay, 30);

  return {
    year: lunarYear,
    month: lunarMonthInYear,
    day: adjustedLunarDay,
    monthName: lunarMonths[lunarMonthInYear],
    dayName: lunarDays[adjustedLunarDay - 1] || lunarDays[29]
  };
};

// 安全加载图标组件
const AppIcon = ({ className }) => {
  const [imgError, setImgError] = useState(false);
  // 尝试加载 public/icon.png，如果失败则显示 Calendar 图标
  return (
    <div className={`${className} flex items-center justify-center overflow-hidden relative`}>
      {!imgError ? (
        <img 
          src="/icon.png" 
          alt="App Icon" 
          className="w-full h-full object-contain" 
          onError={() => setImgError(true)} 
        />
      ) : (
        <Calendar className="w-1/2 h-1/2 text-blue-600" />
      )}
    </div>
  );
};

// 检测运行环境
const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI;
};

const isCapacitor = () => {
  return typeof window !== 'undefined' && window.Capacitor;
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
  
  const [authMode, setAuthMode] = useState('login'); 
  const [recoveryUser, setRecoveryUser] = useState(null); 
  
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
  const [records, setRecords] = useState({}); 

  // --- UI 状态 ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedDateStr, setSelectedDateStr] = useState('');
  const [inputHours, setInputHours] = useState('');
  const [dataFilePath, setDataFilePath] = useState(() => {
    return localStorage.getItem('ot_data_file_path') || '';
  });

  const calendarRef = useRef(null);
  const windowRef = useRef(null);
  const fileInputRef = useRef(null);

  // 触摸滑动状态
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  // 初始化
  useEffect(() => {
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
      // 同时保存到文件
      if (dataFilePath) {
        saveAllDataToFile();
      }
    }
  }, [users, dataFilePath]);

  useEffect(() => {
    if (currentUser && records && typeof records === 'object') {
      const storageKey = currentUser.isGuest ? 'ot_records_guest' : `ot_records_${currentUser.username}`;
      localStorage.setItem(storageKey, JSON.stringify(records));
      // 同时保存到文件
      if (dataFilePath) {
        saveAllDataToFile();
      }
    }
  }, [records, currentUser, dataFilePath]);

  // --- 文件读写辅助函数 ---
  const saveAllDataToFile = async () => {
    if (!dataFilePath) return;

    try {
      if (typeof window !== 'undefined' && window.electronAPI) {
        // 保存所有用户的数据
        const allData = {
          users: users,
          records: {}
        };

        // 收集所有用户的记录
        users.forEach(user => {
          const storageKey = user.isGuest ? 'ot_records_guest' : `ot_records_${user.username}`;
          const userRecords = localStorage.getItem(storageKey);
          if (userRecords) {
            try {
              allData.records[user.username] = JSON.parse(userRecords);
            } catch (e) {
              console.error(`解析用户 ${user.username} 的记录失败:`, e);
            }
          }
        });

        // Electron 环境
        await window.electronAPI.writeFile(dataFilePath, JSON.stringify(allData, null, 2));
      }
    } catch (error) {
      console.error('保存文件失败:', error);
    }
  };

  const loadAllDataFromFile = async () => {
    if (!dataFilePath) return null;

    try {
      if (typeof window !== 'undefined' && window.electronAPI) {
        // Electron 环境
        const content = await window.electronAPI.readFile(dataFilePath);
        if (content) {
          const allData = JSON.parse(content);
          if (allData && typeof allData === 'object') {
            return {
              users: allData.users || [],
              records: allData.records || {}
            };
          }
        }
      }
    } catch (error) {
      console.error('读取文件失败:', error);
    }
    return null;
  };

  const selectDataFilePath = async () => {
    try {
      if (typeof window !== 'undefined' && window.electronAPI) {
        const filePath = await window.electronAPI.selectFile();
        if (filePath) {
          setDataFilePath(filePath);
          localStorage.setItem('ot_data_file_path', filePath);
          // 立即尝试从新位置加载数据
          const allData = await loadAllDataFromFile();
          if (allData) {
            // 加载用户列表
            if (allData.users && Array.isArray(allData.users)) {
              setUsers(allData.users);
              // 保存到 LocalStorage
              localStorage.setItem('ot_users', JSON.stringify(allData.users));
            }
            // 加载当前用户的记录
            if (currentUser && allData.records && allData.records[currentUser.username]) {
              setRecords(allData.records[currentUser.username]);
            }
            alert('已从新位置加载数据');
          } else {
            alert('已设置存储位置，当前数据将保存到此文件');
          }
        }
      }
    } catch (error) {
      console.error('选择文件失败:', error);
      alert('选择文件失败');
    }
  };

  // --- 认证逻辑 (保持不变) ---
  const handleLoginSuccess = async (user) => {
    setAuthError('');
    let userRecords = {};

    // 优先从文件加载
    if (dataFilePath) {
      try {
        const allData = await loadAllDataFromFile();
        if (allData && allData.records && allData.records[user.username]) {
          userRecords = allData.records[user.username];
        }
      } catch (e) {
        console.error("File load error", e);
      }
    }

    // 如果文件不存在或加载失败，从 LocalStorage 加载
    if (Object.keys(userRecords).length === 0) {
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
        console.error("LocalStorage load error", e);
      }
    }

    setRecords(userRecords);
    setCurrentUser(user);
    
    if (user.isGuest) {
      localStorage.setItem('ot_last_user', 'guest_mode_user');
    } else {
      localStorage.setItem('ot_last_user', user.username);
      localStorage.setItem('ot_remember_pass', rememberMe);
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

  // 触摸滑动处理
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    const swipeDistance = touchStart - touchEnd;
    const minSwipeDistance = 50; // 最小滑动距离

    if (swipeDistance > minSwipeDistance) {
      // 向左滑动，下个月
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else if (swipeDistance < -minSwipeDistance) {
      // 向右滑动，上个月
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    }
  };

  const handleBackupData = async () => {
    console.log('开始备份数据...');
    const dataStr = JSON.stringify(records, null, 2);
    console.log('数据大小:', dataStr.length, 'bytes');

    // 在 Capacitor 环境下使用文件系统 API
    if (isCapacitor()) {
      console.log('检测到 Capacitor 环境');
      try {
        // 动态导入 Capacitor 插件
        console.log('导入 Filesystem 插件...');
        const Filesystem = (await import('@capacitor/filesystem')).Filesystem;

        const fileName = `Backup_${currentUser.username}_${new Date().toISOString().slice(0,10)}.json`;
        console.log('文件名:', fileName);

        // 写入文件到 Downloads 目录
        console.log('写入文件到 Downloads...');
        const result = await Filesystem.writeFile({
          path: fileName,
          data: dataStr,
          directory: 'Downloads',
          encoding: 'utf8'
        });
        console.log('文件写入成功:', result);

        alert(`备份成功！\n文件已保存到：${fileName}\n路径：下载文件夹`);
      } catch (error) {
        console.error('备份失败:', error);

        // 尝试使用 Documents 目录
        console.log('尝试保存到 Documents 目录...');
        try {
          const Filesystem = (await import('@capacitor/filesystem')).Filesystem;
          const fileName = `Backup_${currentUser.username}_${new Date().toISOString().slice(0,10)}.json`;

          const result = await Filesystem.writeFile({
            path: fileName,
            data: dataStr,
            directory: 'Documents',
            encoding: 'utf8'
          });
          console.log('文件写入成功:', result);

          alert(`备份成功！\n文件已保存到：${fileName}\n路径：文档文件夹`);
        } catch (error2) {
          console.error('Documents 目录也失败:', error2);

          // 最后尝试降级到 Blob 下载
          console.log('降级到 Blob 下载方式...');
          try {
            const blob = new Blob([dataStr], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Backup_${currentUser.username}.json`;
            link.click();
            URL.revokeObjectURL(url);
            alert('备份成功！文件已下载');
          } catch (e) {
            console.error('所有方式都失败:', e);
            alert('备份失败，请重试');
          }
        }
      }
    } else {
      console.log('使用 Web/Electron 下载方式');
      // Web/Electron 环境使用传统下载方式
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Backup_${currentUser.username}.json`;
      link.click();
      URL.revokeObjectURL(url);
    }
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
      <div 
        className="min-h-screen w-full bg-gray-100 flex items-center justify-center font-sans text-gray-800 relative p-4"
        style={{ paddingTop: 'env(safe-area-inset-top, 20px)' }}
      >
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200 animate-in fade-in zoom-in-95 duration-300">
          <div className="flex justify-center mb-6">
             <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200 text-white">
                <AppIcon className="w-10 h-10 text-white" />
             </div>
          </div>
          
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
            {authMode === 'login' && '欢迎回来'}
            {authMode === 'register' && '注册新用户'}
            {authMode === 'forgot' && '找回密码'}
          </h2>

          <div className="space-y-4">
            {/* 用户名 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
              <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={authForm.username} 
                onChange={e => setAuthForm({...authForm, username: e.target.value})} 
                disabled={authMode === 'forgot' && recoveryUser !== null} 
              />
            </div>

            {/* 密码框 */}
            {(authMode === 'login' || authMode === 'register') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码 {authMode === 'register' && '(至少3位)'}</label>
                <input type="password" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} />
              </div>
            )}

            {/* 注册密保 */}
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">密保问题</label>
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

            {/* 找回密码 */}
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
            
            {/* 登录选项 */}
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
            
            {/* 按钮 */}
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
            
            {/* 切换链接 */}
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
          <button onClick={onGuestLogin} className="absolute bottom-8 left-0 right-0 mx-auto w-[300px] flex items-center justify-center gap-2 text-gray-500 hover:text-blue-600 bg-white px-5 py-2.5 rounded-full shadow-md border border-gray-100 transition-all hover:shadow-lg">
            <Eye size={16} /><span className="font-bold text-sm">访客模式</span>
          </button>
        )}
      </div>
    );
  }

  return (
    // 主容器：增加顶部 padding 适配状态栏 env(safe-area-inset-top)
    <div 
      ref={windowRef} 
      className="min-h-screen w-full bg-gray-100 flex flex-col items-center pl-2.5 pr-2.5 pb-2.5 sm:pl-2.5 sm:pr-2.5 sm:pb-2.5 font-sans text-gray-800"
      style={{ paddingTop: 'calc(env(safe-area-inset-top, 24px) + 12px)' }} 
    >
      <div className="w-full max-w-5xl flex-1 flex flex-col gap-3">
        {/* Header */}
        <div className="flex-shrink-0 flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-5 md:p-4 rounded-2xl shadow-sm border border-gray-200">
          <div className="w-full md:w-auto flex justify-between items-center gap-4">
            <div className="flex items-center gap-3">
               <div className="w-14 h-14 md:w-10 md:h-10 bg-white rounded-xl shadow-lg shadow-blue-100 flex items-center justify-center border border-gray-100 p-1 text-blue-600">
                  {/* 使用 AppIcon 组件加载图标 */}
                  <AppIcon className="w-full h-full" />
               </div>
               <div className="flex flex-col">
                  <h1 className="text-2xl md:text-lg font-bold text-gray-800 tracking-tight leading-tight">打卡日历</h1>                
                  <p className="text-sm md:text-[10px] text-gray-500 font-medium leading-none">Work Life Balance</p>
               </div>
            </div>
            {/* 用户名 Pill */}
            <div className={`flex items-center gap-2 px-4 py-2 md:px-3 md:py-1.5 rounded-lg text-base md:text-sm font-bold border ml-auto md:ml-4 ${currentUser.isGuest ? 'bg-gray-100 text-gray-500 border-gray-200' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                {currentUser.isGuest ? <Eye size={16} /> : <User size={16} />}
                <span className="max-w-[100px] md:max-w-[80px] truncate">{currentUser.username}</span>
            </div>
          </div>
          
          <div className="w-full md:w-auto flex justify-between md:justify-end items-center gap-3">
             <div className="flex-1 md:flex-none flex justify-center items-center bg-gray-100 rounded-lg p-1">
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-2 md:p-1.5 hover:bg-white hover:shadow rounded-md transition-all text-gray-600"><ChevronLeft size={18} /></button>
                <span className="w-32 md:w-24 text-center font-bold text-base md:text-sm text-gray-700">{currentDate.getFullYear()}年 {currentDate.getMonth() + 1}月</span>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-2 md:p-1.5 hover:bg-white hover:shadow rounded-md transition-all text-gray-600"><ChevronRight size={18} /></button>
             </div>
             <div className="flex items-center gap-2">
               <button onClick={() => setCurrentDate(new Date())} className="text-sm md:text-xs font-semibold text-blue-600 bg-gray-100 hover:bg-white hover:shadow px-4 py-3 md:px-3 md:py-2 rounded-lg transition-all whitespace-nowrap">今天</button>
               <button onClick={() => setIsSettingsOpen(true)} className="p-3 md:p-2 text-gray-600 bg-gray-100 hover:bg-white hover:text-blue-600 hover:shadow rounded-lg transition-all" title="设置"><Settings size={20} /></button>
             </div>
          </div>
        </div>

        {/* Calendar Body */}
        <div ref={calendarRef} className="flex-1 flex flex-col min-h-0 bg-white md:rounded-2xl rounded-t-2xl rounded-b-[2.5rem] shadow-xl border border-gray-200 overflow-hidden">
          <div className="flex-shrink-0 grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {weekDays.map(d => <div key={d} className="py-2 text-center text-xs font-semibold text-gray-500">{d}</div>)}
          </div>
          <div
            className="flex-1 grid grid-cols-7 grid-rows-6 bg-white"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {allCells.map((day, index) => {
              if (index === totalSlots - 1) return <div key={`info-cell-${index}`} className="border border-gray-100 bg-gray-50/50"></div>;
              if (!day) return <div key={`b-${index}`} className="bg-gray-50/50 border border-gray-100"></div>;
              
              const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const record = records?.[dateKey];
              const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
              const holiday = getHoliday(currentDate.getFullYear(), currentDate.getMonth(), day);
              const lunarDate = getLunarDate(currentDate.getFullYear(), currentDate.getMonth(), day);

              return (
                <div key={dateKey} onClick={() => handleDateClick(day)} onContextMenu={handleDateContextMenu}
                  className={`border border-gray-100 p-1 sm:p-2 relative transition-all duration-200 cursor-pointer group hover:bg-blue-50 active:bg-blue-100 select-none flex flex-col items-start ${isToday ? 'bg-blue-50/50' : 'bg-white'}`}>
                  <span className={`text-xs sm:text-sm font-medium w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full flex-shrink-0 ${isToday ? 'bg-blue-600 text-white shadow-md' : 'text-gray-700'}`}>{day}</span>

                  <div className="mt-0.5 sm:mt-1 flex flex-col gap-0.5 w-full overflow-hidden">
                    {record?.type === 'overtime' && <div className="flex items-center gap-0.5 bg-orange-100 text-orange-700 px-1 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-none"><Clock size={10} className="sm:w-3 sm:h-3"/><span>+{record.hours}</span></div>}
                    {record?.type === 'leave' && <div className="flex items-center gap-0.5 bg-purple-100 text-purple-700 px-1 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-none"><Plane size={10} className="sm:w-3 sm:h-3"/><span>假{record.hours}</span></div>}
                    {record?.type === 'rest' && <>
                      <div className="flex items-center gap-0.5 bg-emerald-100 text-emerald-700 px-1 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-none"><Coffee size={10} className="sm:w-3 sm:h-3"/><span>休</span></div>
                      {record.hours > 0 && <div className="flex items-center gap-0.5 bg-orange-100 text-orange-700 px-1 py-0.5 rounded text-[9px] sm:text-[10px] font-bold leading-none"><Clock size={10} className="sm:w-3 sm:h-3"/><span>+{record.hours}</span></div>}
                    </>}
                  </div>
                  {/* 显示农历日期或节日 */}
                  {holiday ? (
                    <span className="absolute bottom-1 right-1.5 text-xs sm:text-sm text-red-500 font-bold opacity-90 pointer-events-none truncate max-w-full">{holiday}</span>
                  ) : (
                    <span className="absolute bottom-1 right-1.5 text-xs sm:text-sm text-gray-400 opacity-80 pointer-events-none truncate max-w-full">{lunarDate.dayName}</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer: 手机版横向三个模块，桌面版一排显示 */}
          <div className="flex-shrink-0 bg-gray-50 px-4 py-4 md:px-6 md:py-4 border-t border-gray-200">
            {/* 手机版：横向三个模块，每个模块左图标右文字（三行） */}
            <div className="flex md:hidden justify-between gap-2">
              {/* 休息 */}
              <div className="flex-1 flex items-center gap-2 bg-white rounded-2xl p-2.5 shadow-md">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Coffee className="w-4 h-4"/>
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <p className="text-[10px] text-gray-500 font-bold leading-tight">休息</p>
                  <p className="text-base font-bold text-gray-800 leading-tight truncate">{stats.restDays}</p>
                  <p className="text-[10px] text-gray-400 leading-tight">天</p>
                </div>
              </div>

              {/* 加班 */}
              <div className="flex-1 flex items-center gap-2 bg-white rounded-2xl p-2.5 shadow-md">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Clock className="w-4 h-4"/>
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <p className="text-[10px] text-gray-500 font-bold leading-tight">加班</p>
                  <p className="text-base font-bold text-gray-800 leading-tight truncate">{stats.totalOvertime}</p>
                  <p className="text-[10px] text-gray-400 leading-tight">小时</p>
                </div>
              </div>

              {/* 请假 */}
              <div className="flex-1 flex items-center gap-2 bg-white rounded-2xl p-2.5 shadow-md">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Plane className="w-4 h-4"/>
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <p className="text-[10px] text-gray-500 font-bold leading-tight">请假</p>
                  <p className="text-base font-bold text-gray-800 leading-tight truncate">{stats.totalLeave}</p>
                  <p className="text-[10px] text-gray-400 leading-tight">小时</p>
                </div>
              </div>
            </div>

            {/* 桌面版：水平排列 */}
            <div className="hidden md:flex flex-wrap items-center justify-start gap-8">
              <div className="flex-shrink-0 w-10 h-10 bg-white border border-gray-100 rounded-xl flex flex-col items-center justify-center text-[9px] font-bold text-gray-600 leading-tight shadow-sm">
                <span>本月</span>
                <span>统计</span>
              </div>

              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Coffee className="w-4 h-4"/>
                </div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">休息</p>
                <p className="text-lg font-bold text-gray-800 leading-none">{stats.restDays}</p>
                <p className="text-[10px] text-gray-500 font-normal">天</p>
              </div>

              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Clock className="w-4 h-4"/>
                </div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">加班</p>
                <p className="text-lg font-bold text-gray-800 leading-none">{stats.totalOvertime}</p>
                <p className="text-[10px] text-gray-500 font-normal">小时</p>
              </div>

              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Plane className="w-4 h-4"/>
                </div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">请假</p>
                <p className="text-lg font-bold text-gray-800 leading-none">{stats.totalLeave}</p>
                <p className="text-[10px] text-gray-500 font-normal">小时</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Input Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs sm:max-w-sm p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3"><span className="w-1.5 h-6 rounded-full bg-blue-600"></span><h3 className="text-lg font-bold text-gray-800">{selectedDateStr}</h3></div>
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
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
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
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs sm:max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Settings size={18}/> 设置</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
            </div>
            <div className="p-3 overflow-y-auto max-h-[60vh]">
              {/* 数据存储位置 - 仅在非访客模式和 Electron 环境下显示 */}
              {!currentUser.isGuest && isElectron() && (
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">数据存储</div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 truncate">
                      {dataFilePath || '未设置（使用本地存储）'}
                    </div>
                    <button onClick={selectDataFilePath} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 whitespace-nowrap">
                      修改位置
                    </button>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    {dataFilePath ? '数据将保存到指定文件，下次启动自动读取' : '数据保存在浏览器本地存储中'}
                  </div>
                </div>
              )}

              {/* 移动端/浏览器环境提示 */}
              {!currentUser.isGuest && !isElectron() && (
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">数据存储</div>
                  <div className="px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
                    {isCapacitor() ? 'Android/iOS 版本：数据保存在应用本地存储中' : '浏览器版本：数据保存在浏览器本地存储中'}
                  </div>
                  <div className="text-[10px] text-gray-400 mt-1">
                    如需备份或迁移数据，请使用"备份数据"功能导出 JSON 文件
                  </div>
                </div>
              )}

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
                         <input type="password" placeholder="新密码" className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-blue-500"
                            value={authForm.newPassword} onChange={e => setAuthForm({...authForm, newPassword: e.target.value})} />
                         <button onClick={onChangePassword} className="px-3 py-2 bg-gray-800 text-white rounded-lg text-sm font-bold hover:bg-gray-700 whitespace-nowrap">修改</button>
                       </div>
                       {passwordMsg && <div className="text-xs text-emerald-600 font-bold mt-1 text-center animate-in fade-in slide-in-from-top-1">{passwordMsg}</div>}
                     </div>
                  </div>
                </div>
              )}
            </div>
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
               <div className="text-xs text-gray-400 flex items-center gap-1">
                 <Info size={12}/> v2.0.2   by:伯符yoy
               </div>
               <button onClick={onLogout} className="flex items-center gap-2 text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors">
                 <LogOut size={16}/> <span className="hidden sm:inline">退出登录</span><span className="sm:hidden">退出</span>
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}