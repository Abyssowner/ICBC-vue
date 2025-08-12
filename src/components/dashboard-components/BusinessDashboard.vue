<template>
    <div class="dashboard-business-component">
      <!-- 简化的标题 -->
      <h2 class="dashboard-title">业务分析概览</h2>
      
      <!-- 支行业绩对比分析部分 -->
      <div class="analysis-section branch-performance">
        <h3 class="section-title">支行业绩对比</h3>
        <branch-comparison-chart ref="branchChart" />
      </div>
      
      <!-- 私银客户发展分析部分 -->
      <div class="analysis-section private-banking">
        <h3 class="section-title">私银客户发展</h3>
        <private-banking-analysis ref="privateAnalysis" />
      </div>
    </div>
  </template>
  
  <script>
  import BranchComparisonChart from '@/components/BranchComparisonChart.vue';
  import PrivateBankingAnalysis from '@/components/PrivateBankingAnalysis.vue';
  
  export default {
    name: 'DashboardBusinessOverview',
    components: {
      BranchComparisonChart,
      PrivateBankingAnalysis
    },
    data() {
      return {
        refreshTimer: null
      };
    },
    mounted() {
      // 设置自动刷新
      this.setupAutoRefresh();
      
      // 初始化完成后触发一次调整大小事件，确保图表正确渲染
      this.$nextTick(() => {
        window.dispatchEvent(new Event('resize'));
      });
    },
    methods: {
      setupAutoRefresh() {
        // 每5分钟刷新一次数据
        this.refreshTimer = setInterval(() => {
          this.refreshData();
        }, 5 * 60 * 1000);
      },
      
      refreshData() {
        // 刷新各组件数据
        if (this.$refs.branchChart && typeof this.$refs.branchChart.updateChart === 'function') {
          this.$refs.branchChart.updateChart();
        }
        
        if (this.$refs.privateAnalysis && typeof this.$refs.privateAnalysis.refreshData === 'function') {
          this.$refs.privateAnalysis.refreshData();
        }
        
        console.log('业务分析数据已刷新 -', new Date().toLocaleTimeString());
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
  .dashboard-business-component {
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
  
  .analysis-section {
    flex: 1;
    margin-bottom: 20px;
    background-color: rgba(16, 42, 76, 0.8);
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    padding: 15px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  
  .section-title {
    font-size: 20px;
    margin: 0 0 15px 0;
    color: #7fade0;
    font-weight: bold;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(160, 180, 255, 0.3);
  }
  
  .branch-performance {
    min-height: 450px;
  }
  
  .private-banking {
    min-height: 480px;
  }
  
  /* 覆盖子组件样式 */
  :deep(.chart-container) {
    height: 350px !important;
  }
  
  :deep(.tabs) {
    border-bottom-color: #3a5795 !important;
  }
  
  :deep(.tab-item) {
    color: #7fade0 !important;
    font-size: 16px !important;
  }
  
  :deep(.tab-item.active) {
    color: #a0b4ff !important;
    border-bottom-color: #5d7dcf !important;
  }
  
  :deep(table) {
    border-color: #3a5795 !important;
  }
  
  :deep(th) {
    background-color: rgba(42, 69, 133, 0.5) !important;
    color: #a0b4ff !important;
    font-size: 16px !important;
    padding: 12px !important;
  }
  
  :deep(td) {
    color: #e0e9ff !important;
    font-size: 15px !important;
    padding: 10px !important;
    border-color: #3a5795 !important;
  }
  
  :deep(.average-row) {
    background-color: rgba(42, 69, 133, 0.3) !important;
  }
  
  :deep(.title), :deep(h2), :deep(h3) {
    color: #a0b4ff !important;
  }
  
  @media screen and (min-width: 2560px) {
    .dashboard-title {
      font-size: 32px;
      margin-bottom: 30px;
    }
    
    .section-title {
      font-size: 26px;
      margin-bottom: 20px;
    }
    
    :deep(.chart-container) {
      height: 450px !important;
    }
    
    :deep(.tab-item) {
      font-size: 20px !important;
    }
    
    :deep(th) {
      font-size: 20px !important;
      padding: 15px !important;
    }
    
    :deep(td) {
      font-size: 18px !important;
      padding: 12px !important;
    }
  }
  </style>