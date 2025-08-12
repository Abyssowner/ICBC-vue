<template>
    <div class="branch-comparison">
      <h1>支行业绩对比分析</h1>
      <p>比较不同支行的关键业务指标</p>
      <BranchComparisonChart />
    </div>
  </template>
  
  <script>
  import BranchComparisonChart from '@/components/BranchComparisonChart.vue'
  
  export default {
    name: 'BranchComparisonView',
    components: {
      BranchComparisonChart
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
  }
  </script>
  
  <style scoped>
  .branch-comparison {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
  }
  
  h1 {
    color: #3a5a97;
    margin-bottom: 10px;
  }
  
  p {
    color: #666;
    margin-bottom: 20px;
  }
  </style>