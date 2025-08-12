<template>
    <div class="manager-analysis">
      <h3 class="subsection-title">
        客户经理业绩排名
        <div class="outlet-filter">
          <span>筛选网点:</span>
          <select v-model="selectedOutletFilter" @change="filterManagers">
            <option value="all">全部网点</option>
            <option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
              {{ outlet.name }}
            </option>
          </select>
        </div>
      </h3>
      
      <div class="manager-table-container">
        <table class="manager-table">
          <thead>
            <tr>
              <th>排名</th>
              <th>客户经理</th>
              <th>所属网点</th>
              <th>重点客户数</th>
              <th>新增客户数</th>
              <th>私银产品销量</th>
              <th>AUM(万元)</th>
              <th>同比增长</th>
              <th>业绩指数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(manager, index) in filteredManagers" :key="manager.id" :class="{'top-manager': index < 3}">
              <td class="rank">{{ index + 1 }}</td>
              <td>{{ manager.name }}</td>
              <td>{{ getOutletName(manager.outletId) }}</td>
              <td>{{ manager.keyCustomers }}</td>
              <td>{{ manager.newCustomers }}</td>
              <td>{{ manager.productSales }}</td>
              <td>{{ formatNumber(manager.aum) }}</td>
              <td :class="{'positive': manager.growth > 0, 'negative': manager.growth < 0}">
                {{ manager.growth > 0 ? '+' : '' }}{{ manager.growth }}%
              </td>
              <td class="performance">{{ manager.performanceIndex }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>
  
  <script>
  import { outlets, managers, getOutletName, formatNumber } from '@/utils/DongshanBranchData';
  
  export default {
    name: 'ManagerAnalysis',
    data() {
      return {
        outlets,
        managers,
        selectedOutletFilter: 'all',
        filteredManagers: []
      };
    },
    created() {
      this.filterManagers();
    },
    methods: {
      getOutletName,
      formatNumber,
      // 筛选客户经理 (根据所选网点)
      filterManagers() {
        if (this.selectedOutletFilter === 'all') {
          this.filteredManagers = [...this.managers].sort((a, b) => b.performanceIndex - a.performanceIndex);
        } else {
          this.filteredManagers = this.managers
            .filter(manager => manager.outletId === this.selectedOutletFilter)
            .sort((a, b) => b.performanceIndex - a.performanceIndex);
        }
      }
    }
  };
  </script>
  
  <style scoped>
  .subsection-title {
    font-size: 16px;
    color: #34495e;
    margin: 15px 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  
  .outlet-filter {
    display: flex;
    align-items: center;
    font-size: 14px;
  }
  
  .outlet-filter span {
    margin-right: 8px;
    color: #7f8c8d;
  }
  
  .outlet-filter select {
    padding: 5px 10px;
    border-radius: 4px;
    border: 1px solid #ddd;
    background-color: white;
    font-size: 13px;
  }
  
  .manager-table-container {
    overflow-x: auto;
    margin: 15px 0;
  }
  
  .manager-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  
  .manager-table th {
    background-color: #f8f9fa;
    padding: 10px;
    text-align: left;
    border-bottom: 2px solid #eee;
    color: #34495e;
    font-weight: 600;
    white-space: nowrap;
  }
  
  .manager-table td {
    padding: 12px 10px;
    border-bottom: 1px solid #eee;
  }
  
  .manager-table tr:hover {
    background-color: #f8f9fa;
  }
  
  .top-manager {
    background-color: #f0f9f4;
  }
  
  .rank {
    font-weight: bold;
    color: #7f8c8d;
  }
  
  .top-manager .rank {
    color: #27ae60;
  }
  
  .performance {
    font-weight: bold;
    color: #3498db;
  }
  
  .top-manager .performance {
    color: #27ae60;
  }
  
  .positive {
    color: #2ecc71;
  }
  
  .negative {
    color: #e74c3c;
  }
  </style>