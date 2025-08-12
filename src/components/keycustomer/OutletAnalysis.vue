<template>
    <div class="outlet-analysis">
      <h3 class="subsection-title">东山支行网点业绩排名</h3>
      <div class="outlet-performance-cards">
        <div 
          v-for="(outlet, index) in sortedOutletsByPerformance" 
          :key="outlet.id"
          class="outlet-card"
          :class="{'top-performer': index < 3}"
        >
          <div class="outlet-rank">{{ index + 1 }}</div>
          <div class="outlet-info">
            <div class="outlet-name">{{ outlet.name }}</div>
            <div class="outlet-manager">网点主管: {{ outlet.manager }}</div>
            <div class="outlet-stats">
              <div class="outlet-stat">
                <span class="stat-name">重点客户数:</span>
                <span class="stat-value">{{ outlet.keyCustomers }}</span>
              </div>
              <div class="outlet-stat">
                <span class="stat-name">AUM增长率:</span>
                <span class="stat-value" :class="{'positive': outlet.aumGrowth > 0, 'negative': outlet.aumGrowth < 0}">
                  {{ outlet.aumGrowth > 0 ? '+' : '' }}{{ outlet.aumGrowth }}%
                </span>
              </div>
              <div class="outlet-stat">
                <span class="stat-name">目标完成率:</span>
                <span class="stat-value">{{ outlet.targetCompletion }}%</span>
              </div>
            </div>
          </div>
          <div class="outlet-performance">
            <div class="performance-label">业绩指数</div>
            <div class="performance-value">{{ outlet.performanceIndex }}</div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import { outlets } from '@/utils/DongshanBranchData';
  
  export default {
    name: 'OutletAnalysis',
    data() {
      return {
        outlets
      };
    },
    computed: {
      // 网点性能排序 (用于排名显示)
      sortedOutletsByPerformance() {
        return [...this.outlets].sort((a, b) => b.performanceIndex - a.performanceIndex);
      }
    }
  };
  </script>
  
  <style scoped>
  .outlet-performance-cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    margin: 20px 0;
  }
  
  .outlet-card {
    display: flex;
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 15px;
    width: calc(33.33% - 10px);
    position: relative;
    border-left: 4px solid #95a5a6;
    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  }
  
  .outlet-card.top-performer {
    border-left-color: #2ecc71;
    background-color: #f0f9f4;
  }
  
  .outlet-rank {
    font-size: 24px;
    font-weight: bold;
    color: #7f8c8d;
    margin-right: 15px;
    min-width: 30px;
    text-align: center;
  }
  
  .top-performer .outlet-rank {
    color: #27ae60;
  }
  
  .outlet-info {
    flex: 1;
  }
  
  .outlet-name {
    font-weight: bold;
    margin-bottom: 5px;
    color: #2c3e50;
  }
  
  .outlet-manager {
    font-size: 12px;
    color: #7f8c8d;
    margin-bottom: 8px;
  }
  
  .outlet-stats {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  
  .outlet-stat {
    font-size: 12px;
    display: flex;
    justify-content: space-between;
  }
  
  .stat-name {
    color: #7f8c8d;
    margin-right: 5px;
  }
  
  .stat-value.positive {
    color: #2ecc71;
  }
  
  .stat-value.negative {
    color: #e74c3c;
  }
  
  .outlet-performance {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-width: 70px;
    margin-left: 10px;
  }
  
  .performance-label {
    font-size: 12px;
    color: #7f8c8d;
    text-align: center;
  }
  
  .performance-value {
    font-size: 20px;
    font-weight: bold;
    color: #3498db;
  }
  
  .top-performer .performance-value {
    color: #27ae60;
  }
  
  @media (max-width: 1200px) {
    .outlet-card {
      width: calc(50% - 10px);
    }
  }
  
  @media (max-width: 768px) {
    .outlet-card {
      width: 100%;
    }
  }
  </style>