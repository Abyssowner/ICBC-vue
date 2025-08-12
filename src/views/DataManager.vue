<template>
    <div class="data-manager-container">
      <h1>数据管理控制台</h1>
      
      <div class="action-panel">
        <div class="action-card">
          <h2>初始化所有预约数据</h2>
          <p>这将初始化所有预定义的预约数据，包括7月28日至7月31日的数据。</p>
          <button @click="initAllData" :disabled="isLoading">
            {{ isLoadingAll ? '初始化中...' : '初始化所有数据' }}
          </button>
          <div v-if="allDataResult" class="result-info" :class="{ success: allDataResult.success }">
            <p>{{ allDataResult.message }}</p>
            <p v-if="allDataResult.count">成功添加: {{ allDataResult.count }} 条记录</p>
          </div>
        </div>
        
        <div class="action-card">
          <h2>初始化7月28日数据</h2>
          <p>这将只初始化2025年7月28日的预约数据。</p>
          <button @click="initJuly28Data" :disabled="isLoading">
            {{ isLoadingJuly28 ? '初始化中...' : '初始化7月28日数据' }}
          </button>
          <div v-if="july28Result" class="result-info" :class="{ success: july28Result.success }">
            <p>{{ july28Result.message }}</p>
            <p v-if="july28Result.count">成功添加: {{ july28Result.count }} 条记录</p>
          </div>
        </div>
        
        <div class="action-card">
          <h2>清理重复数据</h2>
          <p>清理重复的预约记录（同一天同一房间同一时段只保留一条）。</p>
          <button @click="cleanDuplicateData" :disabled="isLoading">
            {{ isLoadingClean ? '清理中...' : '清理重复数据' }}
          </button>
          <div v-if="cleanResult" class="result-info" :class="{ success: cleanResult.success }">
            <p>{{ cleanResult.message }}</p>
            <p v-if="cleanResult.removedCount !== undefined">移除: {{ cleanResult.removedCount }} 条记录</p>
            <p v-if="cleanResult.remainingCount !== undefined">剩余: {{ cleanResult.remainingCount }} 条记录</p>
          </div>
        </div>
        
        <div class="action-card">
          <h2>修复数据一致性</h2>
          <p>修复时间与时段不匹配的数据（例如：时间是13:00但时段是上午）。</p>
          <button @click="fixConsistency" :disabled="isLoading">
            {{ isLoadingFix ? '修复中...' : '修复数据一致性' }}
          </button>
          <div v-if="fixResult" class="result-info" :class="{ success: fixResult.success }">
            <p>{{ fixResult.message }}</p>
            <p v-if="fixResult.fixedCount !== undefined">修复: {{ fixResult.fixedCount }} 条记录</p>
          </div>
        </div>
      </div>
      
      <div class="data-view">
        <h2>当前数据</h2>
        <button @click="loadCurrentData" :disabled="isLoadingData">
          {{ isLoadingData ? '加载中...' : '刷新数据' }}
        </button>
        
        <div v-if="isLoadingData" class="loading">加载数据中...</div>
        
        <div v-else-if="currentData.length === 0" class="no-data">
          暂无数据
        </div>
        
        <table v-else class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>日期</th>
              <th>时段</th>
              <th>房间</th>
              <th>时间</th>
              <th>支行</th>
              <th>联系人</th>
              <th>人数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="booking in currentData" :key="booking.id">
              <td>{{ booking.id }}</td>
              <td>{{ booking.date }}</td>
              <td>{{ booking.period === 'morning' ? '上午' : '下午' }}</td>
              <td>{{ getRoomName(booking.roomId) }}</td>
              <td>{{ booking.time }}</td>
              <td>{{ booking.branch }}</td>
              <td>{{ booking.contact }}</td>
              <td>{{ booking.attendees }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="back-link">
        <router-link to="/">返回首页</router-link>
      </div>
    </div>
  </template>
  
  <script>
  import apiService from '@/services/api';
  
  export default {
    name: 'DataManager',
    data() {
      return {
        isLoadingAll: false,
        isLoadingJuly28: false,
        isLoadingClean: false,
        isLoadingFix: false,
        isLoadingData: false,
        
        allDataResult: null,
        july28Result: null,
        cleanResult: null,
        fixResult: null,
        
        currentData: [],
        
        rooms: [
          { id: 1, name: '活动大厅', capacity: 40 },
          { id: 2, name: '欧式房', capacity: 10 },
          { id: 3, name: '长桌室', capacity: 15 },
          { id: 4, name: '江景房', capacity: 5 },
          { id: 5, name: '红酒房', capacity: 10 },
          { id: 6, name: '侧景茶室', capacity: 10 },
          { id: 7, name: '江景茶室', capacity: 15 },
          { id: 8, name: '中心餐厅', capacity: 30 }
        ]
      };
    },
    computed: {
      isLoading() {
        return this.isLoadingAll || this.isLoadingJuly28 || this.isLoadingClean || this.isLoadingFix || this.isLoadingData;
      }
    },
    methods: {
      async initAllData() {
        this.isLoadingAll = true;
        try {
          const response = await apiService.initAllData();
          this.allDataResult = response.data;
          await this.loadCurrentData();
        } catch (error) {
          console.error('初始化所有数据失败:', error);
          this.allDataResult = {
            success: false,
            message: `初始化失败: ${error.message || '未知错误'}`
          };
        } finally {
          this.isLoadingAll = false;
        }
      },
      
      async initJuly28Data() {
        this.isLoadingJuly28 = true;
        try {
          const response = await apiService.initJuly28Data();
          this.july28Result = response.data;
          await this.loadCurrentData();
        } catch (error) {
          console.error('初始化7月28日数据失败:', error);
          this.july28Result = {
            success: false,
            message: `初始化失败: ${error.message || '未知错误'}`
          };
        } finally {
          this.isLoadingJuly28 = false;
        }
      },
      
      async cleanDuplicateData() {
        this.isLoadingClean = true;
        try {
          const response = await apiService.cleanDuplicateData();
          this.cleanResult = response.data;
          await this.loadCurrentData();
        } catch (error) {
          console.error('清理重复数据失败:', error);
          this.cleanResult = {
            success: false,
            message: `清理失败: ${error.message || '未知错误'}`
          };
        } finally {
          this.isLoadingClean = false;
        }
      },
      
      async fixConsistency() {
        this.isLoadingFix = true;
        try {
          const response = await apiService.fixDataConsistency();
          this.fixResult = response.data;
          await this.loadCurrentData();
        } catch (error) {
          console.error('修复数据一致性失败:', error);
          this.fixResult = {
            success: false,
            message: `修复失败: ${error.message || '未知错误'}`
          };
        } finally {
          this.isLoadingFix = false;
        }
      },
      
      async loadCurrentData() {
        this.isLoadingData = true;
        try {
          const response = await apiService.getAllBookings();
          this.currentData = response.data || [];
          
          // 按日期和房间ID排序
          this.currentData.sort((a, b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date);
            if (a.period !== b.period) return a.period === 'morning' ? -1 : 1;
            return a.roomId - b.roomId;
          });
        } catch (error) {
          console.error('加载当前数据失败:', error);
          this.currentData = [];
        } finally {
          this.isLoadingData = false;
        }
      },
      
      getRoomName(roomId) {
        const room = this.rooms.find(r => r.id === roomId);
        return room ? room.name : `未知房间(${roomId})`;
      }
    },
    created() {
      this.loadCurrentData();
    }
  };
  </script>
  
  <style scoped>
  .data-manager-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    font-family: Arial, sans-serif;
  }
  
  h1 {
    text-align: center;
    color: #2c3e50;
    margin-bottom: 30px;
  }
  
  .action-panel {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
    margin-bottom: 40px;
  }
  
  .action-card {
    background-color: #f8f9fa;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .action-card h2 {
    font-size: 18px;
    margin-top: 0;
    color: #3498db;
    margin-bottom: 10px;
  }
  
  .action-card p {
    color: #7f8c8d;
    font-size: 14px;
    margin-bottom: 15px;
  }
  
  button {
    background-color: #3498db;
    color: white;
    border: none;
    padding: 10px 15px;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
    transition: background-color 0.2s;
  }
  
  button:hover:not(:disabled) {
    background-color: #2980b9;
  }
  
  button:disabled {
    background-color: #bdc3c7;
    cursor: not-allowed;
  }
  
  .result-info {
    margin-top: 15px;
    padding: 10px;
    border-radius: 4px;
    font-size: 14px;
    background-color: #f8d7da;
    color: #721c24;
  }
  
  .result-info.success {
    background-color: #d4edda;
    color: #155724;
  }
  
  .data-view {
    background-color: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  .data-view h2 {
    margin-top: 0;
    color: #2c3e50;
    margin-bottom: 20px;
  }
  
  .loading, .no-data {
    text-align: center;
    padding: 40px;
    color: #7f8c8d;
    font-style: italic;
  }
  
  .data-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 20px;
  }
  
  .data-table th, .data-table td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #eee;
  }
  
  .data-table th {
    background-color: #f8f9fa;
    color: #2c3e50;
    font-weight: bold;
  }
  
  .data-table tr:hover {
    background-color: #f5f7fa;
  }
  
  .back-link {
    margin-top: 30px;
    text-align: center;
  }
  
  .back-link a {
    color: #3498db;
    text-decoration: none;
    font-weight: bold;
  }
  
  .back-link a:hover {
    text-decoration: underline;
  }
  </style>