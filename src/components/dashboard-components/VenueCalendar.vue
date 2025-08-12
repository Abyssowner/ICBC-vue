<template>
    <div class="dashboard-venue-component">
      <!-- 简化的标题 -->
      <h2 class="dashboard-title">场地预约日历</h2>
      
      <div class="calendar-content">
        <!-- 日历主视图 -->
        <div class="calendar-container">
          <div class="calendar-header">
            <button class="nav-btn" @click="prevMonth">
              <i class="fas fa-chevron-left"></i>
            </button>
            <h3 class="calendar-title">{{ currentMonthYear }}</h3>
            <button class="nav-btn" @click="nextMonth">
              <i class="fas fa-chevron-right"></i>
            </button>
          </div>
          
          <div class="calendar-grid">
            <!-- 星期标题 -->
            <div v-for="day in weekDays" :key="day" class="weekday-header">
              {{ day }}
            </div>
            
            <!-- 日期单元格 -->
            <div 
              v-for="(date, index) in calendarDates" 
              :key="index" 
              :class="['date-cell', { 
                'inactive': !date.isCurrentMonth,
                'today': date.isToday,
                'has-events': date.events.length > 0
              }]"
            >
              <div class="date-number">{{ date.day }}</div>
              <div class="events-container">
                <div 
                  v-for="(event, eventIndex) in date.events.slice(0, 3)" 
                  :key="eventIndex" 
                  class="event-item"
                  :class="'event-type-' + event.type"
                >
                  {{ event.title }}
                </div>
                <div v-if="date.events.length > 3" class="more-events">
                  +{{ date.events.length - 3 }} 更多
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 今日预约概览 -->
        <div class="today-events">
          <h3 class="section-title">今日预约 ({{ formatDate(today) }})</h3>
          <div class="events-list">
            <div v-if="todayEvents.length === 0" class="no-events">
              今日暂无预约
            </div>
            <div 
              v-for="(event, index) in todayEvents" 
              :key="index" 
              class="event-card"
              :class="'event-type-' + event.type"
            >
              <div class="event-time">{{ event.time }}</div>
              <div class="event-details">
                <div class="event-title">{{ event.title }}</div>
                <div class="event-location">{{ event.location }}</div>
              </div>
              <div class="event-status" :class="'status-' + event.status">
                {{ getStatusText(event.status) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'DashboardVenueCalendar',
    data() {
      return {
        today: new Date(),
        currentMonth: new Date().getMonth(),
        currentYear: new Date().getFullYear(),
        weekDays: ['日', '一', '二', '三', '四', '五', '六'],
        refreshTimer: null,
        // 模拟数据
        events: []
      };
    },
    computed: {
      currentMonthYear() {
        const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
        return `${this.currentYear}年 ${months[this.currentMonth]}`;
      },
      calendarDates() {
        return this.generateCalendarDates();
      },
      todayEvents() {
        const todayStr = this.formatDateToYYYYMMDD(this.today);
        return this.events.filter(event => event.date === todayStr)
          .sort((a, b) => {
            const timeA = a.time.split(':').map(Number);
            const timeB = b.time.split(':').map(Number);
            return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1]);
          });
      }
    },
    mounted() {
      // 生成模拟数据
      this.generateMockEvents();
      
      // 设置自动刷新
      this.setupAutoRefresh();
    },
    methods: {
      generateCalendarDates() {
        const result = [];
        
        // 获取当月第一天
        const firstDayOfMonth = new Date(this.currentYear, this.currentMonth, 1);
        // 获取当月最后一天
        const lastDayOfMonth = new Date(this.currentYear, this.currentMonth + 1, 0);
        
        // 获取当月第一天是星期几
        const firstDayWeekday = firstDayOfMonth.getDay();
        
        // 获取上个月的部分日期以填充日历第一行
        const prevMonthLastDay = new Date(this.currentYear, this.currentMonth, 0).getDate();
        for (let i = firstDayWeekday - 1; i >= 0; i--) {
          const day = prevMonthLastDay - i;
          const date = new Date(this.currentYear, this.currentMonth - 1, day);
          result.push({
            day,
            date,
            isCurrentMonth: false,
            isToday: this.isSameDay(date, this.today),
            events: this.getEventsForDate(date)
          });
        }
        
        // 当月日期
        for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
          const date = new Date(this.currentYear, this.currentMonth, day);
          result.push({
            day,
            date,
            isCurrentMonth: true,
            isToday: this.isSameDay(date, this.today),
            events: this.getEventsForDate(date)
          });
        }
        
        // 填充下个月的日期，使日历总行数为6
        const remainingCells = 42 - result.length;
        for (let day = 1; day <= remainingCells; day++) {
          const date = new Date(this.currentYear, this.currentMonth + 1, day);
          result.push({
            day,
            date,
            isCurrentMonth: false,
            isToday: this.isSameDay(date, this.today),
            events: this.getEventsForDate(date)
          });
        }
        
        return result;
      },
      
      isSameDay(date1, date2) {
        return date1.getDate() === date2.getDate() && 
               date1.getMonth() === date2.getMonth() && 
               date1.getFullYear() === date2.getFullYear();
      },
      
      getEventsForDate(date) {
        const dateStr = this.formatDateToYYYYMMDD(date);
        return this.events.filter(event => event.date === dateStr);
      },
      
      formatDateToYYYYMMDD(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      },
      
      formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}年${month}月${day}日`;
      },
      
      prevMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
          this.currentMonth = 11;
          this.currentYear--;
        }
      },
      
      nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
          this.currentMonth = 0;
          this.currentYear++;
        }
      },
      
      generateMockEvents() {
        this.events = [];
        
        // 生成当月的随机预约事件
        const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
        const eventTypes = ['meeting', 'training', 'vip', 'maintenance'];
        const locations = ['VIP接待室', '小型会议室', '大型会议室', '培训中心', '产品展示厅'];
        const statusTypes = ['confirmed', 'pending', 'completed'];
        
        // 为每天生成0-3个随机预约
        for (let day = 1; day <= daysInMonth; day++) {
          const eventsCount = Math.floor(Math.random() * 4); // 0-3个预约
          
          for (let i = 0; i < eventsCount; i++) {
            const eventDate = new Date(this.currentYear, this.currentMonth, day);
            // 如果是过去的日期，设置为已完成
            const isPastDate = eventDate < this.today;
            
            const hours = Math.floor(Math.random() * 8) + 9; // 9am-5pm
            const minutes = [0, 30][Math.floor(Math.random() * 2)]; // 0或30分钟
            
            this.events.push({
              date: this.formatDateToYYYYMMDD(eventDate),
              title: this.getRandomEventTitle(),
              type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
              location: locations[Math.floor(Math.random() * locations.length)],
              time: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
              status: isPastDate ? 'completed' : statusTypes[Math.floor(Math.random() * (statusTypes.length - 1))]
            });
          }
        }
        
        // 确保今天有至少1个预约
        const todayStr = this.formatDateToYYYYMMDD(this.today);
        const todayEvents = this.events.filter(event => event.date === todayStr);
        
        if (todayEvents.length < 1) {
          this.events.push({
            date: todayStr,
            title: '重点客户产品推介会',
            type: 'vip',
            location: 'VIP接待室',
            time: '14:30',
            status: 'confirmed'
          });
        }
      },
      
      getRandomEventTitle() {
        const eventTitles = [
          '客户咨询预约',
          '产品推介会',
          '员工培训',
          '理财讲座',
          'VIP客户洽谈',
          '投资分析会',
          '资产配置咨询',
          '设备维护',
          '部门例会',
          '风控会议'
        ];
        return eventTitles[Math.floor(Math.random() * eventTitles.length)];
      },
      
      getStatusText(status) {
        const statusMap = {
          'confirmed': '已确认',
          'pending': '待确认',
          'completed': '已完成'
        };
        return statusMap[status] || status;
      },
      
      setupAutoRefresh() {
        // 每5分钟刷新一次数据
        this.refreshTimer = setInterval(() => {
          this.refreshData();
        }, 5 * 60 * 1000);
      },
      
      refreshData() {
        // 更新今天的日期
        this.today = new Date();
        
        // 可以在这里添加重新获取数据的逻辑
        console.log('场地预约数据已刷新 -', new Date().toLocaleTimeString());
        
        // 重新生成模拟数据
        this.generateMockEvents();
      }
    },
    beforeDestroy() {
      // 清除定时器
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer);
      }
    }
  };
  </script>
  
  <style scoped>
  .dashboard-venue-component {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 15px;
    box-sizing: border-box;
    background-color: #0a1e36;
    color: #fff;
    overflow: hidden;
  }
  
  .dashboard-title {
    font-size: 24px;
    margin: 0 0 20px 0;
    text-align: center;
    color: #a0b4ff;
    font-weight: bold;
    text-shadow: 0 0 10px rgba(160, 180, 255, 0.3);
  }
  
  .calendar-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .calendar-container {
    flex: 2;
    background-color: rgba(16, 42, 76, 0.8);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    padding: 15px;
    display: flex;
    flex-direction: column;
  }
  
  .calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
  }
  
  .calendar-title {
    font-size: 20px;
    color: #a0b4ff;
    margin: 0;
  }
  
  .nav-btn {
    background-color: rgba(42, 69, 133, 0.5);
    border: 1px solid #3a5795;
    color: #a0b4ff;
    border-radius: 4px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
  }
  
  .nav-btn:hover {
    background-color: rgba(42, 69, 133, 0.8);
  }
  
  .calendar-grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    grid-template-rows: 40px repeat(6, 1fr);
    gap: 2px;
  }
  
  .weekday-header {
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
    color: #7fade0;
    background-color: rgba(42, 69, 133, 0.3);
    border-radius: 4px;
  }
  
  .date-cell {
    background-color: rgba(42, 69, 133, 0.2);
    border-radius: 4px;
    padding: 6px;
    min-height: 60px;
    display: flex;
    flex-direction: column;
  }
  
  .date-cell.inactive {
    opacity: 0.5;
  }
  
  .date-cell.today {
    background-color: rgba(93, 125, 207, 0.3);
    box-shadow: 0 0 0 1px #5d7dcf;
  }
  
  .date-cell.has-events {
    background-color: rgba(42, 69, 133, 0.4);
  }
  
  .date-number {
    font-weight: bold;
    color: #a0b4ff;
    margin-bottom: 5px;
  }
  
  .events-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12px;
  }
  
  .event-item {
    padding: 3px 6px;
    border-radius: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 11px;
  }
  
  .more-events {
    font-size: 11px;
    color: #7fade0;
    text-align: center;
  }
  
  .today-events {
    flex: 1;
    background-color: rgba(16, 42, 76, 0.8);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    padding: 15px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  .section-title {
    font-size: 18px;
    margin: 0 0 15px 0;
    color: #7fade0;
    font-weight: bold;
  }
  
  .events-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  
  .no-events {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
    color: #7fade0;
    font-style: italic;
  }
  
  .event-card {
    display: flex;
    background-color: rgba(42, 69, 133, 0.3);
    border-radius: 6px;
    padding: 12px;
    gap: 12px;
  }
  
  .event-time {
    font-size: 16px;
    font-weight: bold;
    color: #a0b4ff;
    min-width: 60px;
  }
  
  .event-details {
    flex: 1;
  }
  
  .event-title {
    font-weight: bold;
    margin-bottom: 5px;
    color: #e0e9ff;
  }
  
  .event-location {
    font-size: 14px;
    color: #7fade0;
  }
  
  .event-status {
    min-width: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    font-size: 14px;
    font-weight: bold;
  }
  
  /* 事件类型颜色 */
  .event-type-meeting {
    border-left: 4px solid #42b983;
  }
  
  .event-type-training {
    border-left: 4px solid #f56c6c;
  }
  
  .event-type-vip {
    border-left: 4px solid #e6a23c;
  }
  
  .event-type-maintenance {
    border-left: 4px solid #909399;
  }
  
  /* 状态颜色 */
  .status-confirmed {
    color: #42b983;
  }
  
  .status-pending {
    color: #e6a23c;
  }
  
  .status-completed {
    color: #909399;
  }
  
  /* 日历事件项目颜色 */
  .event-item.event-type-meeting {
    background-color: rgba(66, 185, 131, 0.2);
    color: #42b983;
  }
  
  .event-item.event-type-training {
    background-color: rgba(245, 108, 108, 0.2);
    color: #f56c6c;
  }
  
  .event-item.event-type-vip {
    background-color: rgba(230, 162, 60, 0.2);
    color: #e6a23c;
  }
  
  .event-item.event-type-maintenance {
    background-color: rgba(144, 147, 153, 0.2);
    color: #909399;
  }
  
  /* 自定义滚动条 */
  .events-list::-webkit-scrollbar {
    width: 6px;
  }
  
  .events-list::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.1);
  }
  
  .events-list::-webkit-scrollbar-thumb {
    background: rgba(160, 180, 255, 0.5);
    border-radius: 3px;
  }
  
  @media screen and (min-width: 2560px) {
    .dashboard-title {
      font-size: 32px;
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    .calendar-title {
      font-size: 26px;
    }
    
    .weekday-header {
      font-size: 18px;
    }
    
    .date-number {
      font-size: 16px;
    }
    
    .event-item {
      font-size: 13px;
    }
    
    .event-time {
      font-size: 18px;
    }
    
    .event-title {
      font-size: 16px;
    }
  }
  </style>