<template>
  <div class="venue-calendar-container">
    <h1 class="page-title">场地预约日历</h1>
    
    <!-- 权限提示信息 -->
    <div class="permission-card" v-if="showPermissionInfo">
      <div class="permission-header">
        <i class="fas" :class="roleIcon"></i>
        <h3>{{ currentRoleName }}权限说明</h3>
        <button class="close-info-btn" @click="dismissPermissionInfo">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="permission-body">
        <template v-if="isDivision">
          <p>您可以查看和管理所指定支行的场地</p>
          <ul>
            <li>查看指定支行场地使用情况</li>
            <li>预约指定支行的场地</li>
            <li>具有审批权限</li>
          </ul>
        </template>
        
        <template v-if="isBranch">
          <p>您可以查看和管理所有支行场地</p>
          <ul>
            <li>预约任何支行的场地</li>
            <li>审批所有场地预约申请</li>
            <li>具有完全管理权限</li>
          </ul>
        </template>
        
        <template v-if="isOutlet">
          <p>您只能预约指定的场地</p>
          <ul>
            <li>查看可预约场地</li>
            <li>提交场地预约申请</li>
            <li>无审批权限</li>
          </ul>
        </template>
      </div>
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
            <span>已预约</span>
          </div>
          <div class="legend-item">
            <span class="legend-color unavailable"></span>
            <span>不可预约</span>
          </div>
        </div>
        <!-- 显示当前用户权限 -->
        <div class="user-role" @click="showPermissionInfo = true">
          <i class="fas" :class="roleIcon"></i>
          <span>{{ currentRoleName }}</span>
        </div>
      </div>
    </div>
    
    <div class="calendar-grid">
      <!-- 星期表头 -->
      <div class="weekday-header" v-for="day in weekdays" :key="day">{{ day }}</div>
      
      <!-- 填充当前月第一天之前的空白 -->
      <div class="empty-cell" v-for="n in firstDayOfWeek" :key="'empty-start-' + n"></div>
      
      <!-- 当前月日历单元格 -->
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
        <!-- 日期显示 -->
        <div class="day-header">
          <span class="day-number">{{ day.day }}</span>
          <span v-if="day.isHoliday" class="holiday-name">{{ day.holidayName }}</span>
        </div>
        
        <!-- 预约时段 -->
        <div class="time-slots">
          <!-- 上午时段 -->
          <div 
            :class="[
              'time-slot',
              { 
                'unavailable': day.isWeekend || day.isHoliday,
                'reserved': !day.isWeekend && !day.isHoliday && day.morning.reserved,
                'editable': canEdit && !day.isWeekend && !day.isHoliday && !day.morning.reserved
              }
            ]"
            @click="handleTimeSlotClick(day, 'morning')"
          >
            <template v-if="day.isWeekend || day.isHoliday">
              <span class="slot-status">不可约</span>
            </template>
            <template v-else-if="day.morning.reserved">
              <span class="slot-time">上午</span>
              <span class="reservation-info">{{ day.morning.event }}</span>
              <!-- 将这三个元素放在同一行 -->
              <div class="reservation-details">
                <span class="reserver-name">{{ day.morning.reserver }}</span>
                <span class="venue-info" v-if="day.morning.venue">
                  <i class="fas fa-map-marker-alt"></i> {{ day.morning.venue }}
                </span>
                <span class="attendees-info" v-if="day.morning.attendees">
                  <i class="fas fa-users"></i> {{ day.morning.attendees }}人
                </span>
              </div>
            </template>
            <template v-else>
              <span class="slot-time">上午</span>
              <span class="slot-status available-text">可预约</span>
            </template>
          </div>
          
          <!-- 下午时段 -->
          <div 
            :class="[
              'time-slot',
              { 
                'unavailable': day.isWeekend || day.isHoliday,
                'reserved': !day.isWeekend && !day.isHoliday && day.afternoon.reserved,
                'editable': canEdit && !day.isWeekend && !day.isHoliday && !day.afternoon.reserved
              }
            ]"
            @click="handleTimeSlotClick(day, 'afternoon')"
          >
            <template v-if="day.isWeekend || day.isHoliday">
              <span class="slot-status">不可约</span>
            </template>
            <template v-else-if="day.afternoon.reserved">
              <span class="slot-time">下午</span>
              <span class="reservation-info">{{ day.afternoon.event }}</span>
              <!-- 将这三个元素放在同一行 -->
              <div class="reservation-details">
                <span class="reserver-name">{{ day.afternoon.reserver }}</span>
                <span class="venue-info" v-if="day.afternoon.venue">
                  <i class="fas fa-map-marker-alt"></i> {{ day.afternoon.venue }}
                </span>
                <span class="attendees-info" v-if="day.afternoon.attendees">
                  <i class="fas fa-users"></i> {{ day.afternoon.attendees }}人
                </span>
              </div>
            </template>
            <template v-else>
              <span class="slot-time">下午</span>
              <span class="slot-status available-text">可预约</span>
            </template>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 预约编辑弹窗 -->
    <div class="modal" v-if="showModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>预约场地</h3>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>预约日期</label>
            <div class="readonly-field">{{ formatDateForDisplay(selectedDate) }} {{ selectedPeriod === 'morning' ? '上午' : '下午' }}</div>
          </div>
          <div class="form-group">
            <label for="event">预约事项</label>
            <input 
              type="text" 
              id="event" 
              v-model="reservationData.event" 
              placeholder="请输入预约事项"
              class="form-input"
            >
          </div>
          <div class="form-row">
            <div class="form-group half-width">
              <label for="venue">场地</label>
              <input 
                type="text" 
                id="venue" 
                v-model="reservationData.venue" 
                placeholder="请输入使用场地"
                class="form-input"
              >
            </div>
            <div class="form-group half-width">
              <label for="attendees">参会人数</label>
              <input 
                type="number" 
                id="attendees" 
                v-model="reservationData.attendees" 
                placeholder="预计人数"
                class="form-input"
                min="1"
              >
            </div>
          </div>
          <div class="form-group">
            <label for="reserver">预约人</label>
            <input 
              type="text" 
              id="reserver" 
              v-model="reservationData.reserver" 
              placeholder="请输入预约人姓名"
              class="form-input"
            >
          </div>
          <div class="form-group">
            <label for="contact">联系方式</label>
            <input 
              type="text" 
              id="contact" 
              v-model="reservationData.contact" 
              placeholder="请输入联系方式"
              class="form-input"
            >
          </div>
          <div class="form-group">
            <label for="notes">备注</label>
            <textarea 
              id="notes" 
              v-model="reservationData.notes" 
              placeholder="可选填写其他信息"
              class="form-textarea"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="closeModal">取消</button>
          <button class="confirm-btn" @click="saveReservation">确认预约</button>
        </div>
      </div>
    </div>
    
    <!-- 角色切换悬浮按钮 -->
    <div class="role-switcher">
      <button class="switcher-button" @click="toggleDropdown">
        <i class="fas fa-user-shield"></i>
        {{ currentRoleName }}
      </button>
      <div class="switcher-dropdown" v-if="showDropdown">
        <div class="dropdown-title">切换用户权限</div>
        <div 
          v-for="(role, key) in roles" 
          :key="key"
          class="role-item"
          :class="{ active: currentRole === key }"
          @click="switchRole(key)"
        >
          <i class="fas" :class="getRoleIcon(key)"></i>
          <span>{{ role.name }}用户</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';

export default {
  name: 'VenueReservationCalendar',
  data() {
    return {
      currentDate: new Date(),
      weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
      showPermissionInfo: true, // 默认显示权限提示
      showDropdown: false, // 控制角色下拉菜单显示
      
      // 节假日数据
      holidays: [
        // 2025年的法定节假日(示例)
        { date: '2025-01-01', name: '元旦' },
        // 春节(例如)
        { date: '2025-01-29', name: '春节' },
        { date: '2025-01-30', name: '春节' },
        { date: '2025-01-31', name: '春节' },
        { date: '2025-02-01', name: '春节' },
        { date: '2025-02-02', name: '春节' },
        { date: '2025-02-03', name: '春节' },
        { date: '2025-02-04', name: '春节' },
        // 清明节
        { date: '2025-04-05', name: '清明节' },
        // 劳动节
        { date: '2025-05-01', name: '劳动节' },
        { date: '2025-05-02', name: '劳动节' },
        { date: '2025-05-03', name: '劳动节' },
        // 端午节
        { date: '2025-06-02', name: '端午节' },
        // 中秋节
        { date: '2025-09-13', name: '中秋节' },
        // 国庆节
        { date: '2025-10-01', name: '国庆节' },
        { date: '2025-10-02', name: '国庆节' },
        { date: '2025-10-03', name: '国庆节' },
        { date: '2025-10-04', name: '国庆节' },
        { date: '2025-10-05', name: '国庆节' },
        { date: '2025-10-06', name: '国庆节' },
        { date: '2025-10-07', name: '国庆节' }
      ],
      // 预约数据
      reservations: [
          // May 2025
          { date: '2025-05-06', period: 'morning', event: '粤秀支行 项目汇报会', reserver: '张经理', contact: '13912345678', venue: '多功能厅A', attendees: 25, notes: '需要投影设备' },
          { date: '2025-05-06', period: 'afternoon', event: '一支行 客户洽谈', reserver: '李总监', contact: '13987654321', venue: 'VIP会议室3', attendees: 8, notes: '准备茶点' },
          { date: '2025-05-08', period: 'morning', event: '二支行 团队培训', reserver: '王主管', contact: '13809876543', venue: '培训室B', attendees: 35, notes: '需要课桌椅排列' },
          { date: '2025-05-13', period: 'afternoon', event: '三支行 产品展示', reserver: '刘经理', contact: '13812345678', venue: '展示厅1', attendees: 40, notes: '需要产品展示台' },
          { date: '2025-05-15', period: 'morning', event: '增城支行 部门会议', reserver: '陈总', contact: '13698765432', venue: '董事会议室', attendees: 12, notes: '准备会议材料' },
          { date: '2025-05-19', period: 'afternoon', event: '五羊支行 客户签约', reserver: '赵经理', contact: '13876543210', venue: '贵宾室2', attendees: 6, notes: '需要签约仪式安排' },
          { date: '2025-05-22', period: 'morning', event: '天平架支行 战略研讨', reserver: '黄董事', contact: '13765432109', venue: '战略会议室', attendees: 15, notes: '需要白板和记号笔' },
          { date: '2025-05-27', period: 'afternoon', event: '番禺支行 年中总结', reserver: '杨总', contact: '13654321098', venue: '多功能厅B', attendees: 50, notes: '需要舞台和音响' },
          
          // June 2025
          { date: '2025-06-03', period: 'morning', event: '东山支行 季度会议', reserver: '周总', contact: '13523456789', venue: '大会议室', attendees: 30, notes: '需要提供午餐' },
          { date: '2025-06-05', period: 'afternoon', event: '德政支行 客户回馈活动', reserver: '吴经理', contact: '13634567890', venue: '接待厅A', attendees: 45, notes: '需要茶歇安排' },
          { date: '2025-06-10', period: 'morning', event: '同福支行 新产品培训', reserver: '郑主管', contact: '13745678901', venue: '培训室A', attendees: 28, notes: '需要电脑设备' },
          { date: '2025-06-12', period: 'afternoon', event: '琶州数字支行 科技展示', reserver: '钱总监', contact: '13856789012', venue: '科技展示厅', attendees: 60, notes: '需要技术人员支持' },
          { date: '2025-06-17', period: 'morning', event: '云山支行 团建活动筹备', reserver: '孙经理', contact: '13967890123', venue: '洽谈室2', attendees: 10, notes: '需要活动策划材料' },
          { date: '2025-06-19', period: 'afternoon', event: '荔湾支行 高端客户沙龙', reserver: '冯总', contact: '13578901234', venue: 'VIP沙龙室', attendees: 15, notes: '高端茶歇与红酒准备' },
          { date: '2025-06-24', period: 'morning', event: '西华支行 内控检查', reserver: '朱主管', contact: '13689012345', venue: '会议室C', attendees: 12, notes: '需要审计资料准备' },
          { date: '2025-06-26', period: 'afternoon', event: '北京支行 远程视频会议', reserver: '韩经理', contact: '13790123456', venue: '视频会议室', attendees: 18, notes: '测试视频设备' },
          { date: '2025-06-30', period: 'morning', event: '大德支行 半年工作总结', reserver: '叶总', contact: '13801234567', venue: '多功能厅C', attendees: 55, notes: '需要分组讨论区域' },
          
          // July 2025
          { date: '2025-07-02', period: 'afternoon', event: '流花支行 营销策略会', reserver: '马经理', contact: '13612345678', venue: '战略会议室', attendees: 14, notes: '准备市场分析报告' },
          { date: '2025-07-04', period: 'morning', event: '环城支行 贵宾客户答谢会', reserver: '林总', contact: '13723456789', venue: '贵宾厅', attendees: 30, notes: '需要礼品准备' },
          { date: '2025-07-08', period: 'afternoon', event: '天河支行 业务培训', reserver: '谢主管', contact: '13834567890', venue: '培训室C', attendees: 45, notes: '培训资料提前打印' },
          { date: '2025-07-11', period: 'morning', event: '芳村支行 客户投资交流会', reserver: '胡总监', contact: '13945678901', venue: '交流厅', attendees: 25, notes: '准备投资产品资料' },
          { date: '2025-07-15', period: 'afternoon', event: '开发区支行 创新项目评审', reserver: '高经理', contact: '13756789012', venue: '董事会议室', attendees: 10, notes: '需要项目展示设备' },
          { date: '2025-07-17', period: 'morning', event: '三支行 财富管理研讨', reserver: '彭总', contact: '13867890123', venue: 'VIP会议室1', attendees: 12, notes: '研讨材料提前准备' },
          { date: '2025-07-18', period: 'afternoon', event: '高新支行 科技金融论坛', reserver: '宋经理', contact: '13978901234', venue: '报告厅', attendees: 80, notes: '需要签到台和接待人员' },
          { date: '2025-07-22', period: 'morning', event: '花城支行 风控分析会', reserver: '唐主管', contact: '13589012345', venue: '会议室D', attendees: 16, notes: '准备风控报告' },
          { date: '2025-07-24', period: 'afternoon', event: '东城支行 跨部门协作会', reserver: '许总监', contact: '13690123456', venue: '大会议室', attendees: 35, notes: '各部门准备工作汇报' },
          { date: '2025-07-29', period: 'morning', event: '粤秀支行 年中战略调整', reserver: '梁董事', contact: '13701234567', venue: '战略会议室', attendees: 18, notes: '需要战略规划文件' },
          { date: '2025-07-31', period: 'afternoon', event: '五羊支行 私银客户专场', reserver: '范经理', contact: '13812345678', venue: '贵宾厅', attendees: 20, notes: '高端茶点及红酒准备' }
          ],
      // 编辑弹窗相关数据
      showModal: false,
      selectedDate: null,
      selectedPeriod: null,
      reservationData: {
        event: '',
        reserver: '',
        contact: '',
        venue: '',
        attendees: '',
        notes: ''
      }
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
    
    // 角色图标
    roleIcon() {
      if (this.isDivision) return 'fa-city';
      if (this.isBranch) return 'fa-building';
      return 'fa-store';
    },
    
    // 用户是否有编辑权限 - 使用Vuex中的角色权限，这里交换权限
    canEdit() {
      return this.isBranch || this.isDivision; // 分行和支行用户都有编辑权限
    },
    
    currentMonthYear() {
      const year = this.currentDate.getFullYear();
      const month = this.currentDate.getMonth() + 1;
      return `${year}年${month}月`;
    },
    
    // 计算当前月第一天是星期几(0-6)
    firstDayOfWeek() {
      const firstDay = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth(),
        1
      );
      return firstDay.getDay();
    },
    
    // 获取当前月的日期并根据用户角色筛选预约数据
    calendarDays() {
      // 获取当前月的天数
      const daysInMonth = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() + 1,
        0
      ).getDate();
      
      const calendarDays = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0); // 重置时间部分，只比较日期
      
      // 根据用户角色筛选预约数据 - 交换分行和支行的逻辑
      let filteredReservations = [...this.reservations];
      
      // 支行用户可以看到所有预约
      if (!this.isBranch) {
        if (this.isDivision) {
          // 分行只能看自己支行的预约(假设当前分行是"一支行")
          filteredReservations = this.reservations.filter(r => 
            r.event.includes('一支行')
          );
        } else if (this.isOutlet) {
          // 网点只能看到本网点提交的预约(假设当前用户是张经理)
          filteredReservations = this.reservations.filter(r => 
            r.reserver === '张经理'
          );
        }
      }
      
      // 只循环当前月的天数
      for (let i = 1; i <= daysInMonth; i++) {
        const currentDate = new Date(
          this.currentDate.getFullYear(),
          this.currentDate.getMonth(),
          i
        );
        
        const isWeekend = currentDate.getDay() === 0 || currentDate.getDay() === 6;
        
        // 检查是否是今天
        const isToday = currentDate.getTime() === today.getTime();
        
        // 检查是否是节假日
        const dateString = this.formatDate(currentDate);
        const holiday = this.holidays.find(h => h.date === dateString);
        const isHoliday = !!holiday;
        const holidayName = holiday ? holiday.name : '';
        
        // 获取预约信息
        const morningReservation = filteredReservations.find(
          r => r.date === dateString && r.period === 'morning'
        );
        const afternoonReservation = filteredReservations.find(
          r => r.date === dateString && r.period === 'afternoon'
        );
        
        calendarDays.push({
          day: i,
          date: dateString,
          isWeekend,
          isHoliday,
          isToday,
          holidayName,
          morning: {
            reserved: !!morningReservation,
            event: morningReservation ? morningReservation.event : '',
            reserver: morningReservation ? morningReservation.reserver : '',
            contact: morningReservation ? morningReservation.contact : '',
            venue: morningReservation ? morningReservation.venue : '',
            attendees: morningReservation ? morningReservation.attendees : '',
            notes: morningReservation ? morningReservation.notes : ''
          },
          afternoon: {
            reserved: !!afternoonReservation,
            event: afternoonReservation ? afternoonReservation.event : '',
            reserver: afternoonReservation ? afternoonReservation.reserver : '',
            contact: afternoonReservation ? afternoonReservation.contact : '',
            venue: afternoonReservation ? afternoonReservation.venue : '',
            attendees: afternoonReservation ? afternoonReservation.attendees : '',
            notes: afternoonReservation ? afternoonReservation.notes : ''
          }
        });
      }
      
      return calendarDays;
    }
  },
  methods: {
    ...mapActions('user', ['changeRole']),
    
    // 角色切换器方法
    toggleDropdown() {
      this.showDropdown = !this.showDropdown;
    },
    
    switchRole(role) {
      if (this.currentRole !== role) {
        this.changeRole(role);
      }
      this.showDropdown = false;
    },
    
    getRoleIcon(role) {
      const icons = {
        division: 'fa-city',
        branch: 'fa-building',
        outlet: 'fa-store'
      };
      return icons[role] || 'fa-user';
    },
    
    // 关闭权限提示
    dismissPermissionInfo() {
      this.showPermissionInfo = false;
    },
    
    // 处理时段点击
    handleTimeSlotClick(day, period) {
      // 检查是否有权限，以及该时段是否可编辑
      if (!this.canEdit) {
        // 无权限用户点击时显示提示
        if (this.isOutlet) {
          alert('网点用户无权直接预约场地，请联系支行管理员');
        }
        return;
      }
      
      if (day.isWeekend || day.isHoliday) return; // 不可预约时段不响应
      
      // 如果已预约，显示详情而不是编辑窗口
      if ((period === 'morning' && day.morning.reserved) || 
          (period === 'afternoon' && day.afternoon.reserved)) {
        const reservationInfo = period === 'morning' ? day.morning : day.afternoon;
        alert(`预约详情：\n预约事项：${reservationInfo.event}\n预约人：${reservationInfo.reserver}\n场地：${reservationInfo.venue}\n人数：${reservationInfo.attendees}人\n联系方式：${reservationInfo.contact}\n备注：${reservationInfo.notes}`);
        return;
      }
      
      // 可预约时段，打开编辑弹窗
      this.selectedDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth(),
        day.day
      );
      this.selectedPeriod = period;
      
      // 预填充当前角色相关信息，交换分行和支行
      const prefixMap = {
        division: '一支行', // 修改为分行对应的支行
        branch: '总行', // 修改为支行对应的总行
        outlet: '网点'
      };
      
      this.reservationData = {
        event: prefixMap[this.currentRole] + ' ',
        reserver: '',
        contact: '',
        venue: '',
        attendees: '',
        notes: ''
      };
      this.showModal = true;
    },
    
    // 关闭编辑弹窗
    closeModal() {
      this.showModal = false;
      this.selectedDate = null;
      this.selectedPeriod = null;
    },
    
    // 保存预约
    saveReservation() {
      // 表单验证
      if (!this.reservationData.event || !this.reservationData.reserver || !this.reservationData.venue) {
        alert('请填写预约事项、预约人和场地');
        return;
      }
      
      // 创建新预约
      const newReservation = {
        date: this.formatDate(this.selectedDate),
        period: this.selectedPeriod,
        event: this.reservationData.event,
        reserver: this.reservationData.reserver,
        contact: this.reservationData.contact || '',
        venue: this.reservationData.venue || '',
        attendees: this.reservationData.attendees ? parseInt(this.reservationData.attendees) : '',
        notes: this.reservationData.notes || ''
      };
      
      // 添加到预约列表
      this.reservations.push(newReservation);
      
      // 关闭弹窗
      this.closeModal();
      
      // 成功提示
      alert('预约成功！');
      
      // 实际应用中，应该调用API保存预约
      console.log('保存预约：', newReservation);
    },
    
    // 上个月
    previousMonth() {
      this.currentDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() - 1,
        1
      );
    },
    
    // 下个月
    nextMonth() {
      this.currentDate = new Date(
        this.currentDate.getFullYear(),
        this.currentDate.getMonth() + 1,
        1
      );
    },
    
    // 今天
    goToToday() {
      this.currentDate = new Date();
    },
    
    // 日期格式化 (yyyy-mm-dd)
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    
    // 日期格式化，显示用 (yyyy年mm月dd日)
    formatDateForDisplay(date) {
      if (!date) return '';
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}年${month}月${day}日`;
    },
    
    handleClickOutside(event) {
      if (this.$el && !this.$el.contains(event.target)) {
        this.showDropdown = false;
      }
    }
  },
  mounted() {
    // 在实际应用中，这里可以添加API调用获取最新预约数据和节假日信息
    console.log('场地预约日历已加载');
    
    // 监听点击外部关闭下拉菜单
    document.addEventListener('click', this.handleClickOutside);
  },
  beforeDestroy() {
    document.removeEventListener('click', this.handleClickOutside);
  }
};
</script>

<style scoped>
.venue-calendar-container {
  padding: 15px;
  background-color: #f5f7fa;
  min-height: 100vh;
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
  background-color: #e3f2fd;
  border: 1px solid #64b5f6;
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
  cursor: pointer;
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
  background-color: #e3f2fd;
  border: 1px solid #bbdefb;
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
}

.reservation-info {
  font-weight: bold;
  color: #1976d2;
  margin-bottom: 2px;
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 新增: 预约详情信息行 */
.reservation-details {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: nowrap;
  white-space: nowrap;
  overflow: hidden;
  margin-top: 2px;
  font-size: 10px;
  color: #455a64;
}

.venue-info, .attendees-info {
  font-size: 10px;
  color: #455a64;
  display: flex;
  align-items: center;
  gap: 2px;
}

.venue-info i, .attendees-info i {
  font-size: 9px;
}

.reserver-name {
  font-size: 10px;
  color: #757575;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-style: italic;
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

.modal-footer {
  padding: 12px 15px;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #eee;
}

.form-group {
  margin-bottom: 12px;
}

.form-row {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}

.half-width {
  flex: 1;
  margin-bottom: 0;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  color: #34495e;
  font-weight: bold;
  font-size: 14px;
}

.form-input, .form-textarea {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-textarea {
  resize: vertical;
  min-height: 70px;
}

.readonly-field {
  padding: 6px 8px;
  background-color: #f5f7fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  color: #34495e;
  font-size: 14px;
}

.cancel-btn, .confirm-btn {
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s;
  font-size: 14px;
}

.cancel-btn {
  background-color: #ecf0f1;
  border: 1px solid #ddd;
  color: #7f8c8d;
  margin-right: 8px;
}

.confirm-btn {
  background-color: #3498db;
  border: 1px solid #2980b9;
  color: white;
}

.cancel-btn:hover {
  background-color: #dfe6e9;
}

.confirm-btn:hover {
  background-color: #2980b9;
}

/* 权限信息卡片 */
.permission-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
  overflow: hidden;
}

.permission-header {
  background-color: #f8f9fa;
  padding: 12px 15px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid #eee;
  position: relative;
}

.permission-header i {
  font-size: 18px;
  color: #3498db;
}

.permission-header h3 {
  margin: 0;
  font-size: 16px;
  color: #2c3e50;
}

.close-info-btn {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #7f8c8d;
  font-size: 16px;
  cursor: pointer;
}

.permission-body {
  padding: 15px;
}

.permission-body p {
  margin-top: 0;
  color: #34495e;
}

.permission-body ul {
  color: #7f8c8d;
  padding-left: 20px;
}

.permission-body li {
  margin-bottom: 6px;
}

/* 角色切换器样式 */
.role-switcher {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
}

.switcher-button {
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 50px;
  padding: 10px 20px;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  transition: all 0.3s;
}

.switcher-button:hover {
  background-color: #2980b9;
  transform: translateY(-2px);
}

.switcher-dropdown {
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 10px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
  width: 180px;
  overflow: hidden;
}

.dropdown-title {
  padding: 12px 16px;
  font-size: 13px;
  color: #7f8c8d;
  border-bottom: 1px solid #eee;
  text-align: center;
}

.role-item {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.role-item:hover {
  background-color: #f5f7fa;
}

.role-item.active {
  background-color: #e3f2fd;
  color: #3498db;
  font-weight: bold;
}

.role-item i {
  width: 16px;
  text-align: center;
}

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
  .slot-status,
  .reservation-info {
    font-size: 10px;
  }
  
  .reserver-name {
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
    
    .role-switcher {
      bottom: 15px;
      right: 15px;
    }
    
    .switcher-button {
      padding: 8px 15px;
      font-size: 12px;
    }
  }
}
</style>