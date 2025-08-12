<template>
  <div :class="['business-dashboard', {'dashboard-mode': isDashboardMode}]">
    <!-- 添加一个固定位置的悬浮按钮 -->
    <div class="dashboard-screen-button">
      <button @click="enterDashboardScreen" class="dashboard-btn">
        <i class="fas fa-desktop"></i> 进入大屏展示
      </button>
    </div>
    
    <h1 class="dashboard-title">银行业务分析仪表盘</h1>
    
    <!-- 支行业绩对比分析部分 -->
    <div class="analysis-section">
      <h2 class="section-title">支行业绩对比分析</h2>
      <branch-comparison-chart />
    </div>
    
    <!-- 私银客户发展分析部分 -->
    <div class="analysis-section">
      <private-banking-analysis />
    </div>
  </div>
</template>

<script>
  import BranchComparisonChart from '@/components/BranchComparisonChart.vue';
  import PrivateBankingAnalysis from '@/components/PrivateBankingAnalysis.vue';
  
export default {
  name: 'BankingAnalysisDashboard',
  components: {
    BranchComparisonChart,
    PrivateBankingAnalysis
  },
  props: {
    isDashboardMode: {
      type: Boolean,
      default: false
    }
  },
  created() {
    // 检测是否在大屏模式下
    if (this.$route.query.mode === 'dashboard') {
      document.body.classList.add('dashboard-mode');
    }
  },
  beforeDestroy() {
    // 离开页面时移除类
    document.body.classList.remove('dashboard-mode');
  },
  methods: {
    refreshData() {
      // 实现数据刷新逻辑
    },
    enterDashboardScreen() {
      // 导航到大屏页面
      this.$router.push('/dashboard-screen');
    }
  }
};
</script>

<style scoped>
.banking-analysis-dashboard {
  max-width: 1500px;
  width: 95%;
  margin: 0 auto;
  padding: 20px;
}

.dashboard-title {
  color: #2c3e50;
  font-size: 28px;
  text-align: center;
  margin-bottom: 30px;
  font-weight: bold;
}

.analysis-section {
  margin-bottom: 40px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.section-title {
  color: #2c3e50;
  font-size: 22px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #f2f2f2;
}

/* 移除私银客户发展分析的外部边框，因为现在已经在section中有边框了 */
.analysis-section:last-child .tab-content {
  box-shadow: none;
  padding: 0;
}

/* 大屏模式特定样式 */
.business-dashboard.dashboard-mode {
  font-size: 16px; /* 增大字体 */
}

.dashboard-mode .chart-container {
  height: 300px; /* 调整图表高度 */
}

/* 大屏入口按钮样式 */
.dashboard-screen-button {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1000;
}

.dashboard-btn {
  background-color: #2a4585;
  color: white;
  border: none;
  border-radius: 50px;
  padding: 12px 20px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
}

.dashboard-btn:hover {
  background-color: #1d3b7b;
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.dashboard-btn i {
  font-size: 18px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .dashboard-title {
    font-size: 24px;
  }
  
  .section-title {
    font-size: 20px;
  }
  
  .analysis-section {
    padding: 15px;
  }
  
  .dashboard-btn {
    padding: 10px 16px;
    font-size: 14px;
  }
}
</style>