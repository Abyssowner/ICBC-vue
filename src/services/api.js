import axios from 'axios';

// 设置基础URL
axios.defaults.baseURL = 'http://localhost:8888';

// 添加请求拦截器
axios.interceptors.request.use(config => {
  console.log(`发送请求: ${config.method.toUpperCase()} ${config.url}`);
  return config;
}, error => {
  console.error('请求错误:', error);
  return Promise.reject(error);
});

// 添加响应拦截器
axios.interceptors.response.use(response => {
  return response;
}, error => {
  console.error('响应错误:', error);
  
  if (error.message === 'Network Error') {
    console.error('网络错误 - 可能原因: 后端服务未运行或网络连接问题');
    error.additionalInfo = '后端服务可能未启动，请检查服务状态';
  }
  
  return Promise.reject(error);
});

export default {
  // 获取所有预约
  getAllBookings() {
    return axios.get('/api/bookings/all')
      .catch(error => {
        console.error('获取所有预约失败:', error);
        return { data: [] };
      });
  },
  
  // 获取指定日期的预约
  getBookingsByDate(date) {
    console.log(`获取${date}的预约数据`);
    return axios.get(`/api/bookings/date/${date}`)
      .catch(error => {
        console.error(`获取${date}预约失败:`, error);
        return { data: [] };
      });
  },
  
  // 创建新预约
  createBooking(booking) {
    return axios.post('/api/bookings', booking);
  },
  
  // 获取所有房间
  getRooms() {
    return axios.get('/api/rooms')
      .catch(error => {
        console.error('获取房间失败:', error);
        return { 
          data: [
            { id: 1, name: '活动大厅', capacity: 40, image: 1 },
            { id: 2, name: '欧式房', capacity: 10, image: 2 },
            { id: 3, name: '长桌室', capacity: 15, image: 3 },
            { id: 4, name: '江景房', capacity: 5, image: 4 },
            { id: 5, name: '红酒房', capacity: 10, image: 5 },
            { id: 6, name: '侧景茶室', capacity: 10, image: 6 },
            { id: 7, name: '江景茶室', capacity: 15, image: 7 },
            { id: 8, name: '中心餐厅', capacity: 30, image: 8 }
          ]
        };
      });
  },
  
  // 初始化所有预定义数据
  initAllData() {
    return axios.get('/api/init/all-data');
  },
  
  // 初始化7月28日的数据
  initJuly28Data() {
    return axios.get('/api/init/july28');
  },
  
  // 清理重复数据
  cleanDuplicateData() {
    return axios.get('/api/init/clean-data');
  },
  
  // 修复数据一致性问题
  fixDataConsistency() {
    return axios.get('/api/init/fix-consistency');
  },

  // 获取所有联系人列表
    getAllContacts() {
        return axios.get('/api/admin/contacts');
    },
  
  // 根据联系人名称删除预约
  deleteBookingsByContact(contactName) {
    return axios.delete(`/api/admin/bookings/contact/${contactName}`);
  }
};