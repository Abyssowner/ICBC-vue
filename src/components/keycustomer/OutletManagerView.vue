<template>
    <div class="outlet-manager-view">
      <div class="alert alert-info">
        <i class="fas fa-info-circle"></i>
        作为网点用户，您可以查看本网点客户经理的详细业绩数据
      </div>
      
      <!-- 客户经理业绩卡片 -->
      <div class="manager-cards">
        <div 
          v-for="manager in outletManagers" 
          :key="manager.id"
          class="manager-performance-card"
        >
          <div class="manager-header">
            <div class="manager-avatar">{{ manager.name.substring(0, 1) }}</div>
            <div class="manager-info">
              <div class="manager-name">{{ manager.name }}</div>
              <div class="manager-title">客户经理</div>
            </div>
          </div>
          <div class="manager-stats">
            <div class="manager-stat-item">
              <div class="stat-name">重点客户</div>
              <div class="stat-value">{{ manager.keyCustomers }}</div>
            </div>
            <div class="manager-stat-item">
              <div class="stat-name">AUM(万元)</div>
              <div class="stat-value">{{ formatNumber(manager.aum) }}</div>
            </div>
            <div class="manager-stat-item">
              <div class="stat-name">同比增长</div>
              <div class="stat-value" :class="{'positive': manager.growth > 0, 'negative': manager.growth < 0}">
                {{ manager.growth > 0 ? '+' : '' }}{{ manager.growth }}%
              </div>
            </div>
          </div>
          <div class="manager-progress">
            <div class="progress-label">月度目标完成率</div>
            <div class="progress-bar-container">
              <div class="progress-bar" :style="{width: manager.targetCompletion + '%', backgroundColor: getProgressColor(manager.targetCompletion)}"></div>
            </div>
            <div class="progress-value">{{ manager.targetCompletion }}%</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { managers, formatNumber, getOutletName } from '@/utils/DongshanBranchData';
  
  export default {
    name: 'OutletManagerView',
    props: {
      outletId: {
        type: String,
        default: 'ds01' // 默认东山支行营业室
      }
    },
    data() {
      return {
        managers
      };
    },
    computed: {
      // 当前网点的客户经理
      outletManagers() {
        return this.managers.filter(manager => manager.outletId === this.outletId);
      }
    },
    methods: {
      formatNumber,
      getOutletName,
      // 根据完成率获取进度条颜色
      getProgressColor(completion) {
        if (completion >= 90) return '#2ecc71'; // 绿色
        if (completion >= 75) return '#3498db'; // 蓝色
        if (completion >= 60) return '#f39c12'; // 橙色
        return '#e74c3c'; // 红色
      }
    }
  };
  </script>
  
  <style scoped>
  .manager-cards {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-top: 20px;
  }
  
  .manager-performance-card {
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    padding: 20px;
    width: calc(33.33% - 14px);
  }
  
  .manager-header {
    display: flex;
    align-items: center;
    margin-bottom: 15px;
  }
  
  .manager-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background-color: #3498db;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    font-weight: bold;
    margin-right: 12px;
  }
  
  .manager-info {
    flex: 1;
  }
  
  .manager-name {
    font-weight: bold;
    font-size: 16px;
    color: #2c3e50;
  }
  
  .manager-title {
    font-size: 12px;
    color: #7f8c8d;
    margin-top: 2px;
  }
  
  .manager-stats {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 15px;
  }
  
  .manager-stat-item {
    display: flex;
    justify-content: space-between;
    padding-bottom: 8px;
    border-bottom: 1px solid #f1f1f1;
  }
  
  .stat-name {
    font-size: 14px;
    color: #7f8c8d;
  }
  
  .stat-value {
    font-size: 16px;
    font-weight: 600;
    color: #2c3e50;
  }
  
  .positive {
    color: #2ecc71;
  }
  
  .negative {
    color: #e74c3c;
  }
  
  .manager-progress {
    margin-top: 10px;
  }
  
  .progress-label {
    font-size: 14px;
    color: #7f8c8d;
    margin-bottom: 5px;
  }
  
  .progress-bar-container {
    height: 8px;
    background-color: #ecf0f1;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 5px;
  }
  
  .progress-bar {
    height: 100%;
    background-color: #3498db;
    border-radius: 4px;
  }
  
  .progress-value {
    text-align: right;
    font-size: 14px;
    font-weight: 600;
    color: #34495e;
  }
  
  @media (max-width: 1200px) {
    .manager-performance-card {
      width: calc(50% - 10px);
    }
  }
  
  @media (max-width: 768px) {
    .manager-performance-card {
      width: 100%;
    }
  }
  </style>