<template>
    <div class="excel-charts">
      <h1>Excel图表生成器</h1>
      <p>上传Excel文件，自动生成图表</p>
      <ExcelChartGenerator />
    </div>
  </template>
  
  <script>
  import ExcelChartGenerator from '@/components/ExcelChartGenerator.vue'
  
  export default {
    name: 'ExcelChartsView',
    components: {
      ExcelChartGenerator
    }
  }
  </script>
  
  <style scoped>
  .excel-charts {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
  }
  
  h1 {
    color: #42b983;
    margin-bottom: 10px;
  }
  </style>