<template>
    <div class="dashboard-screen">
      <!-- 页面头部 -->
      <header class="dashboard-header">
        <h1>银行业务综合管理大屏</h1>
        <div class="time-display">{{ currentTime }}</div>
        <div class="header-controls">
          <button @click="toggleFullScreen" class="control-btn">
            <i class="fas fa-expand"></i> 全屏
          </button>
        </div>
      </header>
      
      <!-- 主内容区域 -->
      <div class="dashboard-content">
        <!-- 左侧：业务分析仪表盘 -->
        <div class="dashboard-panel business-panel">
          <div class="panel-header">
            <h2>业务分析仪表盘</h2>
          </div>
          <div class="panel-content">
            <!-- 使用专门的大屏组件 -->
            <business-dashboard ref="businessDashboard" />
          </div>
        </div>
        
        <!-- 右上：重点客户数据分析 -->
        <div class="dashboard-panel client-panel">
          <div class="panel-header">
            <h2>重点客户数据分析</h2>
          </div>
          <div class="panel-content">
            <!-- 使用专门的大屏组件 -->
            <customer-analysis ref="customerAnalysis" />
          </div>
        </div>
        
        <!-- 右下：场地预约日历 -->
        <div class="dashboard-panel calendar-panel">
          <div class="panel-header">
            <h2>场地预约日历</h2>
          </div>
          <div class="panel-content">
            <!-- 使用专门的大屏组件 -->
            <venue-calendar ref="venueCalendar" />
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  // 导入专门为大屏设计的组件
  import BusinessDashboard from '@/components/dashboard-components/BusinessDashboard.vue';
  import CustomerAnalysis from '@/components/dashboard-components/CustomerAnalysis.vue';
  import VenueCalendar from '@/components/dashboard-components/VenueCalendar.vue';
  
  export default {
    name: 'DashboardScreen',
    components: {
      BusinessDashboard,
      CustomerAnalysis,
      VenueCalendar
    },
    data() {
      return {
        currentTime: '',
        timer: null,
        refreshTimer: null
      };
    },
    mounted() {
      // 启动定时器更新时间
      this.updateTime();
      this.timer = setInterval(this.updateTime, 1000);
      
      // 设置组件数据自动刷新
      this.setupDataRefresh();
      
      // 监听窗口大小变化以调整布局
      window.addEventListener('resize', this.handleResize);
      
      // 触发一次调整大小事件，确保所有图表正确渲染
      this.$nextTick(() => {
        window.dispatchEvent(new Event('resize'));
      });
    },
    beforeDestroy() {
      // 清理定时器
      if (this.timer) {
        clearInterval(this.timer);
      }
      
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer);
      }
      
      // 移除事件监听
      window.removeEventListener('resize', this.handleResize);
    },
    methods: {
      updateTime() {
        const now = new Date();
        const options = { 
          year: 'numeric', 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit',
          hour12: false 
        };
        this.currentTime = now.toLocaleDateString('zh-CN', options).replace(/\//g, '-');
      },
      
      setupDataRefresh() {
        // 每30分钟刷新一次所有组件数据
        this.refreshTimer = setInterval(() => {
          this.refreshAllData();
        }, 30 * 60 * 1000);
      },
      
      refreshAllData() {
        // 调用各组件的refreshData方法
        if (this.$refs.businessDashboard && typeof this.$refs.businessDashboard.refreshData === 'function') {
          this.$refs.businessDashboard.refreshData();
        }
        
        if (this.$refs.customerAnalysis && typeof this.$refs.customerAnalysis.refreshData === 'function') {
          this.$refs.customerAnalysis.refreshData();
        }
        
        if (this.$refs.venueCalendar && typeof this.$refs.venueCalendar.refreshData === 'function') {
          this.$refs.venueCalendar.refreshData();
        }
        
        console.log('所有大屏数据已刷新 -', new Date().toLocaleTimeString());
      },
      
      handleResize() {
        // 处理窗口大小变化，触发resize事件让图表重新调整大小
        window.dispatchEvent(new Event('resize'));
      },
      
      toggleFullScreen() {
        const element = document.documentElement;
        
        if (!document.fullscreenElement && !document.mozFullScreenElement &&
            !document.webkitFullscreenElement && !document.msFullscreenElement) {
          // 进入全屏
          if (element.requestFullscreen) {
            element.requestFullscreen();
          } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
          } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
          } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
          }
        } else {
          // 退出全屏
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
          }
        }
      }
    }
  };
  </script>
  
  <style scoped>
  .dashboard-screen {
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background-color: #071331;
    color: #fff;
    display: flex;
    flex-direction: column;
  }
  
  .dashboard-header {
    height: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30px;
    background: linear-gradient(90deg, #0d1d42, #1d3b7b);
    border-bottom: 1px solid #2a4585;
  }
  
  .dashboard-header h1 {
    font-size: 28px;
    margin: 0;
    background: linear-gradient(90deg, #fff, #a0b4ff);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 10px rgba(160, 180, 255, 0.3);
  }
  
  .time-display {
    font-size: 18px;
    color: #a0b4ff;
  }
  
  .header-controls {
    display: flex;
    gap: 10px;
  }
  
  .control-btn {
    background: rgba(42, 69, 133, 0.5);
    border: 1px solid #3a5795;
    color: #a0b4ff;
    border-radius: 4px;
    padding: 5px 10px;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  
  .control-btn:hover {
    background: rgba(42, 69, 133, 0.8);
  }
  
  .dashboard-content {
    flex: 1;
    display: grid;
    grid-template-columns: 50% 50%;
    grid-template-rows: 50% 50%;
    gap: 10px;
    padding: 10px;
  }
  
  .dashboard-panel {
    border-radius: 4px;
    background: rgba(13, 40, 80, 0.8);
    border: 1px solid #2a4585;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  
  .business-panel {
    grid-column: 1;
    grid-row: 1 / span 2;
  }
  
  .client-panel {
    grid-column: 2;
    grid-row: 1;
  }
  
  .calendar-panel {
    grid-column: 2;
    grid-row: 2;
  }
  
  .panel-header {
    height: 40px;
    display: flex;
    align-items: center;
    padding: 0 15px;
    background: linear-gradient(90deg, #0d2756, #1d3b7b);
    border-bottom: 1px solid #2a4585;
  }
  
  .panel-header h2 {
    font-size: 18px;
    margin: 0;
    color: #a0b4ff;
  }
  
  .panel-content {
    flex: 1;
    overflow: hidden;
  }
  
  /* 媒体查询，适应不同分辨率的大屏 */
  @media screen and (min-width: 2560px) {
    .dashboard-header h1 {
      font-size: 36px;
    }
    
    .time-display {
      font-size: 24px;
    }
    
    .panel-header h2 {
      font-size: 24px;
    }
    
    .control-btn {
      font-size: 18px;
      padding: 8px 15px;
    }
  }
  </style>