<template>
    <div class="admin-tools-container">
      <h1 class="page-title">管理工具</h1>
  
      <div class="admin-panel">
        <div class="panel-section">
          <h2>删除特定人员预约</h2>
          <p class="description">此功能允许管理员删除指定联系人的所有预约记录。</p>
          <p class="warning"><i class="fas fa-exclamation-triangle"></i> 警告：此操作不可撤销，请谨慎使用！</p>
          
          <div class="contact-selector">
            <div v-if="isLoadingContacts" class="loading-indicator">
              <i class="fas fa-spinner fa-spin"></i> 加载联系人列表中...
            </div>
            <div v-else-if="contacts.length === 0" class="no-data">
              没有找到联系人数据
            </div>
            <div v-else>
              <div class="select-wrapper">
                <select v-model="selectedContact" class="contact-select">
                  <option value="" disabled>请选择联系人</option>
                  <option v-for="contact in contacts" :key="contact" :value="contact">
                    {{ contact }} ({{ getContactBookingCount(contact) }}条预约)
                  </option>
                </select>
                <div class="select-arrow">
                  <i class="fas fa-chevron-down"></i>
                </div>
              </div>
              
              <div class="contact-info" v-if="selectedContact">
                <h3>预约详情</h3>
                <div v-if="isLoadingBookings" class="loading-indicator">
                  <i class="fas fa-spinner fa-spin"></i> 加载预约数据中...
                </div>
                <div v-else>
                  <p>联系人: <strong>{{ selectedContact }}</strong></p>
                  <p>预约总数: <strong>{{ contactBookings.length }}</strong></p>
                  
                  <div class="booking-list">
                    <div v-for="booking in contactBookings" :key="booking.id" class="booking-item">
                      <div class="booking-date">{{ booking.date }}</div>
                      <div class="booking-period">{{ booking.period === 'morning' ? '上午' : '下午' }}</div>
                      <div class="booking-room">{{ getRoomName(booking.roomId) }}</div>
                      <div class="booking-time">{{ booking.time }}</div>
                    </div>
                  </div>
                  
                  <div class="action-buttons">
                    <button 
                      class="delete-btn" 
                      @click="confirmDelete"
                      :disabled="isDeleting"
                    >
                      <i class="fas fa-trash-alt"></i> 
                      {{ isDeleting ? '删除中...' : '删除所有预约' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 删除确认弹窗 -->
      <div class="modal" v-if="showConfirmModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>确认删除</h3>
            <button class="close-btn" @click="cancelDelete">&times;</button>
          </div>
          <div class="modal-body">
            <p class="warning-text">
              <i class="fas fa-exclamation-triangle"></i>
              您即将删除<strong>{{ selectedContact }}</strong>的所有预约记录。
            </p>
            <p>此操作不可撤销，将删除{{ contactBookings.length }}条预约记录。</p>
            <p>请输入联系人姓名"<strong>{{ selectedContact }}</strong>"以确认删除：</p>
            <input 
              type="text" 
              v-model="confirmText" 
              class="confirm-input"
              placeholder="请输入联系人姓名确认"
            >
          </div>
          <div class="modal-footer">
            <button class="cancel-btn" @click="cancelDelete">取消</button>
            <button 
              class="confirm-btn" 
              :disabled="confirmText !== selectedContact || isDeleting"
              @click="executeDelete"
            >
              {{ isDeleting ? '删除中...' : '确认删除' }}
            </button>
          </div>
        </div>
      </div>
      
      <!-- 结果弹窗 -->
      <div class="modal" v-if="showResultModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ deleteSuccess ? '删除成功' : '删除失败' }}</h3>
            <button class="close-btn" @click="closeResultModal">&times;</button>
          </div>
          <div class="modal-body">
            <div v-if="deleteSuccess" class="success-message">
              <i class="fas fa-check-circle"></i>
              <p>{{ deleteMessage }}</p>
            </div>
            <div v-else class="error-message">
              <i class="fas fa-times-circle"></i>
              <p>{{ deleteMessage }}</p>
            </div>
          </div>
          <div class="modal-footer">
            <button class="confirm-btn" @click="closeResultModal">确定</button>
          </div>
        </div>
      </div>
      
      <div class="back-link">
        <router-link to="/" class="back-btn">
          <i class="fas fa-arrow-left"></i> 返回首页
        </router-link>
      </div>
    </div>
  </template>
  
  <script>
  import apiService from '@/services/api';
  
  export default {
    name: 'AdminTools',
    data() {
      return {
        contacts: [],
        isLoadingContacts: false,
        selectedContact: '',
        isLoadingBookings: false,
        contactBookings: [],
        showConfirmModal: false,
        confirmText: '',
        isDeleting: false,
        showResultModal: false,
        deleteSuccess: false,
        deleteMessage: '',
        rooms: [
          { id: 1, name: '活动大厅' },
          { id: 2, name: '欧式房' },
          { id: 3, name: '长桌室' },
          { id: 4, name: '江景房' },
          { id: 5, name: '红酒房' },
          { id: 6, name: '侧景茶室' },
          { id: 7, name: '江景茶室' },
          { id: 8, name: '中心餐厅' }
        ],
        allBookings: []
      };
    },
    methods: {
      // 获取联系人列表
      async loadContacts() {
        this.isLoadingContacts = true;
        try {
          const response = await apiService.getAllContacts();
          if (response.data && response.data.success) {
            this.contacts = response.data.contacts || [];
          } else {
            console.error('获取联系人列表失败:', response.data);
          }
        } catch (error) {
          console.error('获取联系人列表异常:', error);
        } finally {
          this.isLoadingContacts = false;
        }
      },
      
      // 获取所有预约数据
      async loadAllBookings() {
        try {
          const response = await apiService.getAllBookings();
          if (response.data && Array.isArray(response.data)) {
            this.allBookings = response.data;
          } else {
            console.error('获取预约数据格式错误:', response.data);
          }
        } catch (error) {
          console.error('获取预约数据异常:', error);
        }
      },
      
      // 获取特定联系人的预约数据
      async loadContactBookings() {
        if (!this.selectedContact) return;
        
        this.isLoadingBookings = true;
        this.contactBookings = [];
        
        try {
          // 使用本地数据过滤，避免频繁请求后端
          this.contactBookings = this.allBookings.filter(
            booking => booking.contact === this.selectedContact
          );
          
          // 按日期排序
          this.contactBookings.sort((a, b) => {
            return a.date.localeCompare(b.date) || 
                   (a.period === 'morning' ? -1 : 1);
          });
        } catch (error) {
          console.error('获取联系人预约异常:', error);
        } finally {
          this.isLoadingBookings = false;
        }
      },
      
      // 根据roomId获取房间名称
      getRoomName(roomId) {
        const room = this.rooms.find(r => r.id === roomId);
        return room ? room.name : `房间(${roomId})`;
      },
      
      // 获取特定联系人的预约数量
      getContactBookingCount(contactName) {
        return this.allBookings.filter(b => b.contact === contactName).length;
      },
      
      // 打开确认删除弹窗
      confirmDelete() {
        this.confirmText = '';
        this.showConfirmModal = true;
      },
      
      // 取消删除
      cancelDelete() {
        this.showConfirmModal = false;
        this.confirmText = '';
      },
      
      // 执行删除操作
      async executeDelete() {
        if (this.confirmText !== this.selectedContact || this.isDeleting) return;
        
        this.isDeleting = true;
        
        try {
          const response = await apiService.deleteBookingsByContact(this.selectedContact);
          this.deleteSuccess = response.data && response.data.success;
          this.deleteMessage = response.data.message || '操作完成';
          
          if (this.deleteSuccess) {
            // 更新本地数据
            this.allBookings = this.allBookings.filter(
              b => b.contact !== this.selectedContact
            );
            // 清空当前选择
            this.contactBookings = [];
            this.selectedContact = '';
          }
        } catch (error) {
          this.deleteSuccess = false;
          this.deleteMessage = `删除失败: ${error.message || '未知错误'}`;
          console.error('删除预约失败:', error);
        } finally {
          this.isDeleting = false;
          this.showConfirmModal = false;
          this.showResultModal = true;
        }
      },
      
      // 关闭结果弹窗
      closeResultModal() {
        this.showResultModal = false;
        
        // 如果删除成功，重新加载联系人列表
        if (this.deleteSuccess) {
          this.loadContacts();
        }
      }
    },
    watch: {
      selectedContact() {
        this.loadContactBookings();
      }
    },
    created() {
      this.loadContacts();
      this.loadAllBookings();
    }
  };
  </script>
  
  <style scoped>
  .admin-tools-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    background-color: #f5f7fa;
    min-height: 100vh;
  }
  
  .page-title {
    font-size: 22px;
    color: #2c3e50;
    text-align: center;
    margin-bottom: 20px;
  }
  
  .admin-panel {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    padding: 20px;
    margin-bottom: 20px;
  }
  
  .panel-section {
    margin-bottom: 30px;
  }
  
  .panel-section h2 {
    font-size: 18px;
    color: #2c3e50;
    margin-bottom: 10px;
    padding-bottom: 10px;
    border-bottom: 1px solid #eee;
  }
  
  .description {
    color: #7f8c8d;
    font-size: 14px;
    margin-bottom: 15px;
  }
  
  .warning {
    color: #e74c3c;
    font-size: 14px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .contact-selector {
    max-width: 600px;
    margin: 0 auto;
  }
  
  .select-wrapper {
    position: relative;
    margin-bottom: 20px;
  }
  
  .contact-select {
    width: 100%;
    padding: 10px 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    appearance: none;
    background-color: white;
  }
  
  .select-arrow {
    position: absolute;
    right: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #7f8c8d;
    pointer-events: none;
  }
  
  .contact-info {
    border: 1px solid #eee;
    border-radius: 8px;
    padding: 15px;
    margin-top: 20px;
  }
  
  .contact-info h3 {
    font-size: 16px;
    color: #2c3e50;
    margin-top: 0;
    margin-bottom: 15px;
  }
  
  .loading-indicator {
    text-align: center;
    padding: 20px;
    color: #3498db;
  }
  
  .no-data {
    text-align: center;
    padding: 20px;
    color: #7f8c8d;
    font-style: italic;
  }
  
  .booking-list {
    max-height: 300px;
    overflow-y: auto;
    margin-bottom: 20px;
    border-top: 1px solid #f0f0f0;
    border-bottom: 1px solid #f0f0f0;
    padding: 10px 0;
  }
  
  .booking-item {
    display: grid;
    grid-template-columns: 120px 80px 1fr 100px;
    gap: 10px;
    padding: 8px;
    border-bottom: 1px solid #f5f5f5;
    font-size: 14px;
  }
  
  .booking-item:last-child {
    border-bottom: none;
  }
  
  .booking-date, .booking-period, .booking-room, .booking-time {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .booking-date {
    font-weight: bold;
    color: #2c3e50;
  }
  
  .booking-period {
    color: #7f8c8d;
  }
  
  .booking-room {
    color: #3498db;
    font-weight: bold;
  }
  
  .booking-time {
    color: #7f8c8d;
    text-align: right;
  }
  
  .action-buttons {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
  
  .delete-btn {
    background-color: #e74c3c;
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background-color 0.2s;
  }
  
  .delete-btn:hover:not(:disabled) {
    background-color: #c0392b;
  }
  
  .delete-btn:disabled {
    background-color: #e57373;
    cursor: not-allowed;
  }
  
  .modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }
  
  .modal-content {
    background-color: white;
    border-radius: 8px;
    width: 90%;
    max-width: 500px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
  
  .modal-header {
    padding: 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eee;
  }
  
  .modal-header h3 {
    margin: 0;
    font-size: 18px;
    color: #2c3e50;
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 22px;
    color: #7f8c8d;
    cursor: pointer;
  }
  
  .modal-body {
    padding: 20px;
  }
  
  .warning-text {
    color: #e74c3c;
    font-weight: bold;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .confirm-input {
    width: 100%;
    padding: 10px;
    margin-top: 10px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
  }
  
  .modal-footer {
    padding: 15px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    border-top: 1px solid #eee;
  }
  
  .cancel-btn, .confirm-btn {
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
  }
  
  .cancel-btn {
    background-color: #f5f5f5;
    border: 1px solid #ddd;
    color: #333;
  }
  
  .confirm-btn {
    background-color: #e74c3c;
    border: none;
    color: white;
  }
  
  .confirm-btn:disabled {
    background-color: #e57373;
    cursor: not-allowed;
  }
  
  .success-message, .error-message {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
  }
  
  .success-message {
    color: #27ae60;
  }
  
  .error-message {
    color: #e74c3c;
  }
  
  .success-message i, .error-message i {
    font-size: 24px;
  }
  
  .back-link {
    text-align: center;
    margin-top: 20px;
  }
  
  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #3498db;
    text-decoration: none;
    font-size: 14px;
    padding: 8px 16px;
    border-radius: 4px;
    background-color: #ecf0f1;
    transition: background-color 0.2s;
  }
  
  .back-btn:hover {
    background-color: #d6dbdf;
  }
  
  @media (max-width: 768px) {
    .booking-item {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .booking-time {
      text-align: left;
    }
  }
  
  @media (max-width: 480px) {
    .booking-item {
      grid-template-columns: 1fr;
      gap: 4px;
    }
  }
  </style>