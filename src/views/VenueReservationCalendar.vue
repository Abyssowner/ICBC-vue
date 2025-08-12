<template>
    <div class="venue-calendar-container">
      <h1 class="page-title">场地预约日历</h1>
  
      <!-- 角色提示条 -->
      <div class="role-alert warning" v-if="isOutlet">
        <i class="fas fa-exclamation-triangle"></i>
        网点用户可预约本网点场地
      </div>
      <div class="role-alert success" v-if="isDivision">
        <i class="fas fa-check-circle"></i>
        支行用户可预约本支行及下属网点场地
      </div>
      <div class="role-alert info" v-if="isBranch">
        <i class="fas fa-info-circle"></i>
        分行用户可预约所有支行及网点场地
      </div>
  
      <div class="calendar-header">
        <div class="month-selector">
          <button class="nav-btn" @click="previousMonth">
            <i class="fas fa-chevron-left"></i>
          </button>
          <h2 class="current-month">{{ currentMonthYear }}</h2>
          <button class="nav-btn" @click="nextMonth">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
        <div class="calendar-tools">
          <button class="today-btn" @click="goToToday">今天</button>
          <div class="legend">
            <div class="legend-item">
              <span class="legend-color available"></span>
              <span>可预约</span>
            </div>
            <div class="legend-item">
              <span class="legend-color reserved"></span>
              <span>部分预约</span>
            </div>
            <div class="legend-item">
              <span class="legend-color full"></span>
              <span>已约满</span>
            </div>
            <div class="legend-item">
              <span class="legend-color unavailable"></span>
              <span>不可预约</span>
            </div>
          </div>
          <div class="user-role">
            <i class="fas" :class="roleIcon"></i>
            <span>{{ currentRoleName }}</span>
          </div>
        </div>
      </div>
  
      <!-- 加载状态指示器 -->
      <div v-if="isLoading" class="loading-container">
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
        </div>
        <p>加载预约数据中...</p>
      </div>
  
      <!-- 错误提示 -->
      <div v-else-if="loadError" class="error-message">
        <i class="fas fa-exclamation-circle"></i>
        <p>{{ loadError }}</p>
        <button @click="loadBookingData" class="retry-btn">重试</button>
      </div>
  
      <div v-else class="calendar-grid">
        <div class="weekday-header" v-for="day in weekdays" :key="day">{{ day }}</div>
        <div class="empty-cell" v-for="n in firstDayOfWeek" :key="'empty-start-' + n"></div>
        <div 
          v-for="day in calendarDays" 
          :key="day.date"
          :class="[
            'calendar-day', 
            { 
              'weekend': day.isWeekend,
              'holiday': day.isHoliday,
              'today': day.isToday
            }
          ]"
        >
          <div class="day-header">
            <span class="day-number">{{ day.day }}</span>
            <span v-if="day.isHoliday" class="holiday-name">{{ day.holidayName }}</span>
          </div>
          <div class="time-slots">
            <div 
              :class="[
                'time-slot',
                { 
                  'unavailable': day.isWeekend || day.isHoliday,
                  'reserved': !day.isWeekend && !day.isHoliday && day.morning.hasBookings && !day.morning.isFull,
                  'full': !day.isWeekend && !day.isHoliday && day.morning.isFull,
                  'editable': canEdit && !day.isWeekend && !day.isHoliday && !day.morning.isFull
                }
              ]"
              @click="handleTimeSlotClick(day, 'morning')"
            >
              <template v-if="day.isWeekend || day.isHoliday">
                <span class="slot-status">不可约</span>
              </template>
              <template v-else-if="day.morning.isFull">
                <span class="slot-time">上午</span>
                <span class="slot-status full-text">已约满</span>
                <!-- 修改显示：银行+房间 -->
                <div class="booking-list">
                  <div v-for="(booking, index) in day.morning.bookings" :key="'morning-' + index" class="booking-item">
                    <span class="booking-branch">{{ booking.branch }}</span>
                    <span class="booking-room">{{ getRoomName(booking.roomId) }}</span>
                  </div>
                </div>
              </template>
              <template v-else-if="day.morning.hasBookings">
                <span class="slot-time">上午</span>
                <span class="slot-status partial-text">部分可约</span>
                <div class="booked-info">
                  <span>已预约 {{ day.morning.bookedCount }}/8</span>
                </div>
                <!-- 修改显示：银行+房间 -->
                <div class="booking-list">
                  <div v-for="(booking, index) in day.morning.bookings" :key="'morning-' + index" class="booking-item">
                    <span class="booking-branch">{{ booking.branch }}</span>
                    <span class="booking-room">{{ getRoomName(booking.roomId) }}</span>
                  </div>
                </div>
              </template>
              <template v-else>
                <span class="slot-time">上午</span>
                <span class="slot-status available-text">全部可约</span>
              </template>
            </div>
            <div 
              :class="[
                'time-slot',
                { 
                  'unavailable': day.isWeekend || day.isHoliday,
                  'reserved': !day.isWeekend && !day.isHoliday && day.afternoon.hasBookings && !day.afternoon.isFull,
                  'full': !day.isWeekend && !day.isHoliday && day.afternoon.isFull,
                  'editable': canEdit && !day.isWeekend && !day.isHoliday && !day.afternoon.isFull
                }
              ]"
              @click="handleTimeSlotClick(day, 'afternoon')"
            >
              <template v-if="day.isWeekend || day.isHoliday">
                <span class="slot-status">不可约</span>
              </template>
              <template v-else-if="day.afternoon.isFull">
                <span class="slot-time">下午</span>
                <span class="slot-status full-text">已约满</span>
                <!-- 修改显示：银行+房间 -->
                <div class="booking-list">
                  <div v-for="(booking, index) in day.afternoon.bookings" :key="'afternoon-' + index" class="booking-item">
                    <span class="booking-branch">{{ booking.branch }}</span>
                    <span class="booking-room">{{ getRoomName(booking.roomId) }}</span>
                  </div>
                </div>
              </template>
              <template v-else-if="day.afternoon.hasBookings">
                <span class="slot-time">下午</span>
                <span class="slot-status partial-text">部分可约</span>
                <div class="booked-info">
                  <span>已预约 {{ day.afternoon.bookedCount }}/8</span>
                </div>
                <!-- 修改显示：银行+房间 -->
                <div class="booking-list">
                  <div v-for="(booking, index) in day.afternoon.bookings" :key="'afternoon-' + index" class="booking-item">
                    <span class="booking-branch">{{ booking.branch }}</span>
                    <span class="booking-room">{{ getRoomName(booking.roomId) }}</span>
                  </div>
                </div>
              </template>
              <template v-else>
                <span class="slot-time">下午</span>
                <span class="slot-status available-text">全部可约</span>
              </template>
            </div>
          </div>
        </div>
      </div>
  
      <div class="modal" v-if="showFullModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>无可用场地</h3>
            <button class="close-btn" @click="closeFullModal">&times;</button>
          </div>
          <div class="modal-body">
            <p>抱歉，{{ formatDateForDisplay(selectedDate) }} {{ selectedPeriod === 'morning' ? '上午' : '下午' }} 的所有场地已经被预约。</p>
            <p>请选择其他时间段或联系管理员了解更多信息。</p>
          </div>
          <div class="modal-footer">
            <button class="confirm-btn" @click="closeFullModal">确定</button>
          </div>
        </div>
      </div>
  
      <!-- 角色切换器与分析页保持一致 -->
      <role-switcher @role-changed="onRoleChanged" />
    </div>
  </template>
  
  <script>
  import { mapState, mapGetters, mapActions } from 'vuex';
  import RoleSwitcher from '@/components/RoleSwitcher.vue';
  import apiService from '@/services/api';
  
  export default {
    name: 'VenueCalendar',
    components: { RoleSwitcher },
    data() {
      return {
        currentDate: new Date(),
        weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
        showFullModal: false,
        rooms: [
          { id: 1, name: '活动大厅', capacity: 40 },
          { id: 2, name: '欧式房', capacity: 10 },
          { id: 3, name: '长桌室', capacity: 15 },
          { id: 4, name: '江景房', capacity: 5 },
          { id: 5, name: '红酒房', capacity: 10 },
          { id: 6, name: '侧景茶室', capacity: 10 },
          { id: 7, name: '江景茶室', capacity: 15 },
          { id: 8, name: '中心餐厅', capacity: 30 },
        ],
        holidays: [
          { date: '2025-01-01', name: '元旦' },
          { date: '2025-01-29', name: '春节' },{ date: '2025-01-30', name: '春节' },{ date: '2025-01-31', name: '春节' },
          { date: '2025-02-01', name: '春节' },{ date: '2025-02-02', name: '春节' },{ date: '2025-02-03', name: '春节' },{ date: '2025-02-04', name: '春节' },
          { date: '2025-04-05', name: '清明节' },
          { date: '2025-05-01', name: '劳动节' },{ date: '2025-05-02', name: '劳动节' },{ date: '2025-05-03', name: '劳动节' },
          { date: '2025-06-02', name: '端午节' },
          { date: '2025-09-13', name: '中秋节' },
          { date: '2025-10-01', name: '国庆节' },{ date: '2025-10-02', name: '国庆节' },{ date: '2025-10-03', name: '国庆节' },
          { date: '2025-10-04', name: '国庆节' },{ date: '2025-10-05', name: '国庆节' },{ date: '2025-10-06', name: '国庆节' },{ date: '2025-10-07', name: '国庆节' }
        ],
        roomBookings: [], // 从后端获取，不再使用硬编码数据
        selectedDate: null,
        selectedPeriod: null,
        isLoading: false, // 新增：加载状态
        loadError: null, // 新增：加载错误信息
        retryCount: 0, // 新增：重试计数器
        isBackendAvailable: true // 新增：后端可用状态
      };
    },
    computed: {
      ...mapState('user', ['roles', 'currentRole']),
      ...mapGetters('user', [
        'isBranch',
        'isDivision', 
        'isOutlet',
        'currentRoleName',
        'roleLevel'
      ]),
      roleIcon() {
        if (this.isDivision) return 'fa-city';
        if (this.isBranch) return 'fa-building';
        return 'fa-store';
      },
      canEdit() {
        return this.isBranch || this.isDivision;
      },
      currentMonthYear() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth() + 1;
        return `${year}年${month}月`;
      },
      firstDayOfWeek() {
        const firstDay = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth(),
          1
        );
        return firstDay.getDay();
      },
      calendarDays() {
        const daysInMonth = new Date(
            this.currentDate.getFullYear(),
            this.currentDate.getMonth() + 1,
            0
        ).getDate();
        const calendarDays = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
  
        // 使用从后端获取的预约数据
        const filteredBookings = this.roomBookings;
  
        for (let i = 1; i <= daysInMonth; i++) {
            const currentDate = new Date(
            this.currentDate.getFullYear(),
            this.currentDate.getMonth(),
            i
            );
            const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
            const isToday = currentDate.getTime() === today.getTime();
            const dateString = this.formatDate(currentDate);
            const holiday = this.holidays.find(h => h.date === dateString);
            const isHoliday = !!holiday;
            const holidayName = holiday ? holiday.name : '';
            const morningBookings = filteredBookings.filter(
            b => b.date === dateString && b.period === 'morning'
            );
            const afternoonBookings = filteredBookings.filter(
            b => b.date === dateString && b.period === 'afternoon'
            );
            const morningIsFull = morningBookings.length >= 8;
            const afternoonIsFull = afternoonBookings.length >= 8;
            calendarDays.push({
            day: i,
            date: dateString,
            isWeekend,
            isHoliday,
            isToday,
            holidayName,
            morning: {
                hasBookings: morningBookings.length > 0,
                bookedCount: morningBookings.length,
                isFull: morningIsFull,
                bookings: morningBookings
            },
            afternoon: {
                hasBookings: afternoonBookings.length > 0,
                bookedCount: afternoonBookings.length,
                isFull: afternoonIsFull,
                bookings: afternoonBookings
            }
            });
        }
        return calendarDays;
        }
    },
    methods: {
      ...mapActions('user', ['changeRole']),
      switchRole(role) {
        if (this.currentRole !== role) {
          this.changeRole(role);
        }
      },
      getRoleIcon(role) {
        const icons = {
          division: 'fa-city',
          branch: 'fa-building',
          outlet: 'fa-store'
        };
        return icons[role] || 'fa-user';
      },
      // 根据roomId获取房间名称
      getRoomName(roomId) {
        const room = this.rooms.find(r => r.id === roomId);
        return room ? room.name : `房间${roomId}`;
      },
      // 新增：从后端加载预约数据
      async loadBookingData() {
        this.isLoading = true;
        this.loadError = null;
        
        try {
          console.log("开始从后端加载预约数据");
          const response = await apiService.getAllBookings();
          
          if (response.data && Array.isArray(response.data)) {
            console.log(`成功加载 ${response.data.length} 条预约数据`);
            this.roomBookings = response.data;
            this.isBackendAvailable = true;
          } else {
            console.warn("API返回的预约数据格式不正确");
            this.loadError = "无法获取预约数据，格式不正确";
            
            // 如果没有数据，使用默认值
            if (this.retryCount >= 2) {
              console.log("多次重试失败，使用备用数据");
              this.useDefaultBookings();
            }
          }
        } catch (error) {
          console.error("加载预约数据失败:", error);
          this.isBackendAvailable = false;
          
          if (this.retryCount >= 2) {
            console.log("多次重试失败，使用备用数据");
            this.useDefaultBookings();
          } else {
            this.loadError = `无法连接到服务器: ${error.message || '未知错误'}`;
            this.retryCount++;
          }
        } finally {
          this.isLoading = false;
        }
      },
      
      // 在后端不可用时使用默认预约数据
      useDefaultBookings() {
        console.log("使用默认预约数据");
        // 设置一些默认数据，或者保留为空数组
        this.roomBookings = [
          // 仅包含特殊日期的数据，如2025-07-28
          { date: '2025-07-28', period: 'morning', roomId: 1, branch: '一支行', time: '08:30-12:00', contact: '张经理', attendees: 30 },
          { date: '2025-07-28', period: 'morning', roomId: 2, branch: '二支行', time: '09:00-11:30', contact: '李经理', attendees: 8 },
          { date: '2025-07-28', period: 'morning', roomId: 5, branch: '东山支行', time: '10:00-12:00', contact: '王经理', attendees: 6 },
          { date: '2025-07-28', period: 'afternoon', roomId: 3, branch: '荔湾支行', time: '14:00-17:00', contact: '赵经理', attendees: 12 },
          // 添加当前月份的一些示例数据
          { date: '2025-08-06', period: 'morning', roomId: 3, branch: '三支行', time: '08:30-12:00', contact: '尼玛', attendees: 15 },
          { date: '2025-08-07', period: 'morning', roomId: 3, branch: '天河支行', time: '10:00-12:00', contact: '尼玛', attendees: 16 },
          { date: '2025-08-13', period: 'afternoon', roomId: 6, branch: '白云支行', time: '13:30-16:30', contact: '孙经理', attendees: 8 },
          { date: '2025-08-21', period: 'morning', roomId: 7, branch: '海珠支行', time: '08:30-11:30', contact: '周经理', attendees: 10 }
        ];
        this.loadError = "使用本地备用数据显示，部分功能可能受限";
      },
      
      handleTimeSlotClick(day, period) {
        if (!this.canEdit) {
          if (this.isOutlet) alert('网点用户无权直接预约场地，请联系支行管理员');
          return;
        }
        if (day.isWeekend || day.isHoliday) return;
        this.selectedDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth(),
          day.day
        );
        this.selectedPeriod = period;
        if ((period === 'morning' && day.morning.isFull) || (period === 'afternoon' && day.afternoon.isFull)) {
          this.showFullModal = true;
        } else {
          this.$router.push({
            name: 'RoomBooking',
            query: {
              date: this.formatDate(this.selectedDate),
              period: this.selectedPeriod
            }
          });
        }
      },
      closeFullModal() {
        this.showFullModal = false;
      },
      previousMonth() {
        this.currentDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth() - 1,
          1
        );
        this.loadBookingData(); // 变更月份后重新加载数据
      },
      nextMonth() {
        this.currentDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth() + 1,
          1
        );
        this.loadBookingData(); // 变更月份后重新加载数据
      },
      goToToday() {
        this.currentDate = new Date();
        this.loadBookingData(); // 回到今天后重新加载数据
      },
      formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      },
      formatDateForDisplay(date) {
        if (!date) return '';
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return `${year}年${month}月${day}日`;
      },
      onRoleChanged() {
        // 角色变更后重新加载数据
        this.loadBookingData();
      }
    },
    created() {
      // 组件创建时加载数据
      this.loadBookingData();
    }
  };
  </script>
  
  <style scoped>
  .venue-calendar-container {
    padding: 15px;
    background-color: #f5f7fa;
    min-height: 100vh;
  }
  
  /* 新增加载状态样式 */
  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    margin-bottom: 20px;
  }
  
  .loading-spinner {
    font-size: 36px;
    color: #3498db;
    margin-bottom: 15px;
  }
  
  .error-message {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
    background-color: #fff8e1;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    margin-bottom: 20px;
    color: #e67e22;
  }
  
  .error-message i {
    font-size: 36px;
    margin-bottom: 10px;
  }
  
  .retry-btn {
    margin-top: 15px;
    padding: 8px 16px;
    background-color: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
  }
  
  .retry-btn:hover {
    background-color: #2980b9;
  }
  
  .page-title {
    color: #2c3e50;
    font-size: 22px;
    text-align: center;
    margin-bottom: 15px;
  }
  
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    flex-wrap: wrap;
  }
  
  .month-selector {
    display: flex;
    align-items: center;
  }
  
  .current-month {
    margin: 0 10px;
    font-size: 18px;
    color: #2c3e50;
  }
  
  .nav-btn {
    background-color: #ecf0f1;
    border: none;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.3s;
  }
  
  .nav-btn:hover {
    background-color: #d6dbdf;
  }
  
  .calendar-tools {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }
  
  .today-btn {
    padding: 5px 10px;
    background-color: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    margin-right: 10px;
    font-size: 13px;
    transition: background-color 0.3s;
  }
  
  .today-btn:hover {
    background-color: #2980b9;
  }
  
  .legend {
    display: flex;
    align-items: center;
  }
  
  .legend-item {
    display: flex;
    align-items: center;
    margin-left: 10px;
    font-size: 12px;
  }
  
  .legend-color {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 3px;
    margin-right: 3px;
  }
  
  .legend-color.available {
    background-color: #e8f5e9;
    border: 1px solid #81c784;
  }
  
  .legend-color.reserved {
    background-color: #fff3e0;
    border: 1px solid #ffb74d;
  }
  
  .legend-color.full {
    background-color: #ffebee;
    border: 1px solid #e57373;
  }
  
  .legend-color.unavailable {
    background-color: #eeeeee;
    border: 1px solid #bdbdbd;
  }
  
  /* 用户角色显示 */
  .user-role {
    display: flex;
    align-items: center;
    margin-left: 10px;
    background-color: #f1f8e9;
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 12px;
    color: #388e3c;
  }
  
  .user-role i {
    margin-right: 3px;
  }
  
  .calendar-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 5px;
    background-color: white;
    border-radius: 8px;
    padding: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  
  .weekday-header {
    text-align: center;
    font-weight: bold;
    color: #34495e;
    padding: 5px;
    font-size: 13px;
    border-bottom: 1px solid #ecf0f1;
  }
  
  /* 空白单元格样式 */
  .empty-cell {
    background-color: transparent;
    border: none;
  }
  
  .calendar-day {
    border: 1px solid #ecf0f1;
    border-radius: 5px;
    min-height: 120px; /* 增加高度以容纳更多信息 */
    padding: 5px;
    background-color: white;
    transition: box-shadow 0.3s;
  }
  
  .calendar-day:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
  
  .calendar-day.weekend,
  .calendar-day.holiday {
    background-color: #f5f5f5;
  }
  
  .calendar-day.today {
    border: 2px solid #3498db;
  }
  
  .day-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 4px;
  }
  
  .day-number {
    font-weight: bold;
    color: #2c3e50;
    font-size: 14px;
  }
  
  .holiday-name {
    font-size: 10px;
    color: #e74c3c;
    margin-left: 3px;
  }
  
  .time-slots {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .time-slot {
    padding: 5px;
    border-radius: 3px;
    display: flex;
    flex-direction: column;
    font-size: 12px;
    background-color: #e8f5e9;
    border: 1px solid #c8e6c9;
    min-height: 40px; /* 增加高度 */
  }
  
  .time-slot.reserved {
    background-color: #fff3e0;
    border: 1px solid #ffe0b2;
  }
  
  .time-slot.full {
    background-color: #ffebee;
    border: 1px solid #ffcdd2;
  }
  
  .time-slot.unavailable {
    background-color: #eeeeee;
    border: 1px solid #e0e0e0;
    color: #9e9e9e;
  }
  
  /* 可编辑时段样式 */
  .time-slot.editable {
    cursor: pointer;
    position: relative;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  
  .time-slot.editable:hover {
    transform: translateY(-2px);
    box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
  }
  
  .time-slot.editable.reserved:hover {
    background-color: #ffd8a8;
  }
  
  .time-slot.editable:not(.reserved):hover {
    background-color: #dcedc8;
  }
  
  .slot-time {
    font-weight: bold;
    margin-bottom: 2px;
    font-size: 11px;
  }
  
  .slot-status {
    font-size: 11px;
    color: #9e9e9e;
  }
  
  .available-text {
    color: #43a047;
    font-weight: bold;
  }
  
  .partial-text {
    color: #fb8c00;
    font-weight: bold;
  }
  
  .full-text {
    color: #e53935;
    font-weight: bold;
  }
  
  .booked-info {
    font-size: 10px;
    color: #616161;
    margin-top: 2px;
  }
  
  /* 添加预约列表样式 */
  .booking-list {
    margin-top: 4px;
    border-top: 1px dashed #e0e0e0;
    padding-top: 4px;
    font-size: 10px;
    max-height: 80px;
    overflow-y: auto;
  }
  
  .booking-item {
    display: flex;
    justify-content: space-between;
    padding: 2px 0;
    border-bottom: 1px dotted #f0f0f0;
  }
  
  .booking-branch {
    font-weight: bold;
    color: #455a64;
  }
  
  /* 修改：使用新的房间名称样式替代联系人 */
  .booking-room {
    color: #0288d1;
    font-weight: 500;
  }
  
  /* 预约编辑弹窗样式 */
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
    max-width: 450px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }
  
  .modal-header {
    padding: 12px 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #eee;
  }
  
  .modal-header h3 {
    margin: 0;
    color: #2c3e50;
    font-size: 18px;
  }
  
  .close-btn {
    background: none;
    border: none;
    font-size: 22px;
    color: #7f8c8d;
    cursor: pointer;
  }
  
  .modal-body {
    padding: 15px;
  }
  
  .modal-body p {
    margin: 10px 0;
  }
  
  .modal-footer {
    padding: 12px 15px;
    display: flex;
    justify-content: flex-end;
    border-top: 1px solid #eee;
  }
  
  .confirm-btn {
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    transition: background-color 0.3s;
    font-size: 14px;
    background-color: #3498db;
    border: 1px solid #2980b9;
    color: white;
  }
  
  .confirm-btn:hover {
    background-color: #2980b9;
  }
  
  /* 角色提示条样式 */
  .role-alert {
    background-color: #fff3e0;
    color: #e67e22;
    padding: 12px 16px;
    border-radius: 6px;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
  }
  .role-alert.success { background-color: #e8f5e9; color: #4caf50; }
  .role-alert.info { background-color: #e3f2fd; color: #2196f3; }
  .role-alert.warning { background-color: #fff8e1; color: #ff9800; }
  .role-alert i { font-size: 16px; }
  
  /* 响应式调整 */
  @media (max-width: 768px) {
    .calendar-header {
      flex-direction: column;
      align-items: flex-start;
    }
    
    .calendar-tools {
      margin-top: 10px;
      width: 100%;
      justify-content: flex-start;
    }
    
    .user-role {
      margin-top: 8px;
      margin-left: 0;
    }
    
    .calendar-grid {
      grid-template-columns: repeat(7, 1fr);
      gap: 3px;
      padding: 5px;
    }
    
    .weekday-header {
      font-size: 11px;
      padding: 3px;
    }
    
    .calendar-day {
      min-height: 80px;
      padding: 3px;
    }
    
    .day-number {
      font-size: 12px;
    }
    
    .holiday-name {
      font-size: 9px;
    }
    
    .time-slot {
      padding: 3px;
      min-height: 24px;
      font-size: 10px;
    }
    
    .slot-time,
    .slot-status {
      font-size: 10px;
    }
    
    .booking-list {
      max-height: 60px;
      font-size: 9px;
    }
    
    /* 在特别小的屏幕上切换到列表视图 */
    @media (max-width: 480px) {
      .calendar-grid {
        grid-template-columns: repeat(1, 1fr);
      }
      
      .weekday-header {
        display: none;
      }
      
      .empty-cell {
        display: none;
      }
      
      .calendar-day {
        display: flex;
        min-height: auto;
      }
      
      .day-header {
        width: 40px;
        margin-bottom: 0;
        margin-right: 8px;
        align-items: center;
        justify-content: center;
        flex-direction: column;
      }
      
      .time-slots {
        flex: 1;
      }
      
      .booking-list {
        max-height: none;
      }
    }
  }
  </style>