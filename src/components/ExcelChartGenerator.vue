<template>
    <div class="excel-chart-container">
      <div class="upload-section">
        <input type="file" @change="handleFileUpload" accept=".xlsx,.xls" />
        
        <div v-if="sheetNames.length" class="sheet-selector">
          <label>选择工作表：</label>
          <select v-model="selectedSheet">
            <option v-for="sheet in sheetNames" :key="sheet" :value="sheet">{{ sheet }}</option>
          </select>
        </div>
        
        <div v-if="parsedData.length" class="chart-type-selector">
          <label>图表类型：</label>
          <select v-model="chartType">
            <option value="line">折线图</option>
            <option value="bar">柱状图</option>
            <option value="pie">饼图</option>
          </select>
        </div>
      </div>
      
      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
      
      <div v-if="parsedData.length" class="preview-section">
        <h3>数据预览</h3>
        <table>
          <thead>
            <tr>
              <th v-for="(header, index) in headers" :key="index">{{ header }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, rowIndex) in parsedData.slice(0, 5)" :key="rowIndex">
              <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
        <div v-if="parsedData.length > 5" class="preview-note">显示前5行数据...</div>
      </div>
      
      <div ref="chartContainer" class="chart-container" v-show="parsedData.length"></div>
    </div>
  </template>
  
  <script>
  import * as XLSX from 'xlsx';
  import * as echarts from 'echarts';
  
  export default {
    name: 'ExcelChartGenerator',
    data() {
      return {
        workbook: null,
        sheetNames: [],
        selectedSheet: '',
        parsedData: [],
        headers: [],
        chartType: 'line',
        chart: null,
        errorMessage: ''
      };
    },
    watch: {
      selectedSheet() {
        this.parseSheet();
      },
      chartType() {
        this.renderChart();
      }
    },
    methods: {
      handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        this.errorMessage = '';
        
        // 检查文件类型
        const fileType = file.name.split('.').pop().toLowerCase();
        if (fileType !== 'xlsx' && fileType !== 'xls') {
          this.errorMessage = '请上传Excel文件 (.xlsx 或 .xls)';
          return;
        }
  
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = new Uint8Array(e.target.result);
            this.workbook = XLSX.read(data, { type: 'array' });
            this.sheetNames = this.workbook.SheetNames;
            
            if (this.sheetNames.length > 0) {
              this.selectedSheet = this.sheetNames[0];
              this.parseSheet();
            }
          } catch (error) {
            this.errorMessage = '解析Excel文件时出错: ' + error.message;
            console.error('Excel解析错误:', error);
          }
        };
        reader.readAsArrayBuffer(file);
      },
      
      parseSheet() {
        if (!this.workbook || !this.selectedSheet) {
          this.parsedData = [];
          this.headers = [];
          return;
        }
        
        const worksheet = this.workbook.Sheets[this.selectedSheet];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          this.errorMessage = '所选工作表没有数据';
          this.parsedData = [];
          this.headers = [];
          return;
        }
        
        this.headers = jsonData[0];
        this.parsedData = jsonData;
        
        this.$nextTick(() => {
          this.renderChart();
        });
      },
      
      renderChart() {
        if (!this.parsedData.length || this.parsedData.length < 2) return;
        
        if (this.chart) {
          this.chart.dispose();
        }
        
        const chartDom = this.$refs.chartContainer;
        this.chart = echarts.init(chartDom);
        
        // 假设第一列是X轴数据，后续列是不同系列的数据
        const xData = this.parsedData.slice(1).map(row => row[0]);
        const series = [];
        
        for (let i = 1; i < this.headers.length; i++) {
          series.push({
            name: this.headers[i],
            type: this.chartType,
            data: this.parsedData.slice(1).map(row => row[i] || 0)
          });
        }
        
        const option = {
          title: {
            text: `${this.selectedSheet} - ${this.chartType === 'line' ? '折线图' : this.chartType === 'bar' ? '柱状图' : '饼图'}`
          },
          tooltip: {
            trigger: 'axis'
          },
          legend: {
            data: this.headers.slice(1)
          },
          xAxis: this.chartType !== 'pie' ? {
            type: 'category',
            data: xData
          } : undefined,
          yAxis: this.chartType !== 'pie' ? {
            type: 'value'
          } : undefined,
          series: this.chartType !== 'pie' ? series : [{
            type: 'pie',
            radius: '60%',
            data: this.headers.slice(1).map((header, index) => {
              return {
                name: header,
                value: this.parsedData.slice(1).reduce((sum, row) => sum + (row[index + 1] || 0), 0)
              };
            })
          }]
        };
        
        this.chart.setOption(option);
      }
    },
    beforeDestroy() {
      if (this.chart) {
        this.chart.dispose();
      }
    }
  }
  </script>
  
  <style scoped>
  .excel-chart-container {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .upload-section {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f5f5f5;
    border-radius: 4px;
  }
  
  .sheet-selector, .chart-type-selector {
    margin-top: 15px;
  }
  
  select {
    padding: 8px;
    border-radius: 4px;
    border: 1px solid #ccc;
    margin-left: 10px;
  }
  
  .preview-section {
    margin-bottom: 20px;
    overflow-x: auto;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 10px;
  }
  
  th, td {
    border: 1px solid #ddd;
    padding: 8px;
    text-align: left;
  }
  
  th {
    background-color: #f2f2f2;
  }
  
  .preview-note {
    font-style: italic;
    color: #666;
  }
  
  .chart-container {
    width: 100%;
    height: 400px;
    margin-top: 20px;
  }
  
  .error-message {
    color: red;
    margin-bottom: 15px;
  }
  </style>