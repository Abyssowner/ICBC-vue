<template>
    <div class="month-switcher">
      <div class="month-dropdown">
        <button class="month-button" @click="toggleDropdown">
          {{ currentMonthLabel }}
          <i class="dropdown-arrow"></i>
        </button>
        
        <div class="month-options" v-show="isDropdownOpen">
          <div 
            v-for="(month, index) in availableMonths" 
            :key="index"
            class="month-option"
            :class="{ 'selected': selectedMonthIndex === index }"
            @click="selectMonth(index)"
          >
            {{ month.label }}
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  export default {
    name: 'MonthSwitcher',
    props: {
      // Optional: initial month (0-indexed, 0 = January)
      initialMonth: {
        type: Number,
        default: () => new Date().getMonth()
      },
      // Optional: initial year
      initialYear: {
        type: Number,
        default: () => new Date().getFullYear()
      },
      // Optional: how many past months to show
      monthsBack: {
        type: Number,
        default: 11 // Default to show past year
      },
      // Optional: allow future months
      allowFutureMonths: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        selectedMonthIndex: 0,
        availableMonths: [],
        isDropdownOpen: false
      };
    },
    computed: {
      currentMonthLabel() {
        return this.availableMonths[this.selectedMonthIndex]?.label || '选择月份';
      }
    },
    methods: {
      initializeMonths() {
        const months = [];
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        
        // Start with months back
        let startYear = this.initialYear;
        let startMonth = this.initialMonth - this.monthsBack;
        
        // Adjust if we go into previous years
        while (startMonth < 0) {
          startYear--;
          startMonth += 12;
        }
        
        // Generate past months up to current
        for (let i = 0; i <= this.monthsBack; i++) {
          let year = startYear;
          let month = startMonth + i;
          
          // Adjust if we cross into next year
          while (month >= 12) {
            year++;
            month -= 12;
          }
          
          // Skip future months unless allowed
          if (!this.allowFutureMonths && 
              (year > currentYear || (year === currentYear && month > currentMonth))) {
            continue;
          }
          
          months.push({
            year,
            month,
            label: `${year}年${String(month + 1).padStart(2, '0')}月`,
            value: `${year}-${String(month + 1).padStart(2, '0')}`
          });
        }
        
        this.availableMonths = months;
        
        // Set initial selection to current month
        this.selectedMonthIndex = this.availableMonths.findIndex(m => 
          m.year === this.initialYear && m.month === this.initialMonth);
        
        // Default to last month if not found or invalid
        if (this.selectedMonthIndex === -1) {
          this.selectedMonthIndex = this.availableMonths.length - 1;
        }
        
        // Emit initial month
        this.emitMonthChange();
      },
      
      toggleDropdown() {
        this.isDropdownOpen = !this.isDropdownOpen;
        
        // Add a click event listener to close the dropdown when clicking outside
        if (this.isDropdownOpen) {
          setTimeout(() => {
            document.addEventListener('click', this.closeDropdown);
          }, 0);
        }
      },
      
      closeDropdown(event) {
        // Close the dropdown if the click is outside the component
        if (!this.$el.contains(event.target)) {
          this.isDropdownOpen = false;
          document.removeEventListener('click', this.closeDropdown);
        }
      },
      
      selectMonth(index) {
        this.selectedMonthIndex = index;
        this.isDropdownOpen = false;
        document.removeEventListener('click', this.closeDropdown);
        this.emitMonthChange();
      },
      
      emitMonthChange() {
        const selectedMonth = this.availableMonths[this.selectedMonthIndex];
        if (selectedMonth) {
          this.$emit('month-change', {
            year: selectedMonth.year,
            month: selectedMonth.month,
            formatted: selectedMonth.label,
            value: selectedMonth.value
          });
        }
      }
    },
    created() {
      this.initializeMonths();
    },
    beforeDestroy() {
      // Clean up event listener
      document.removeEventListener('click', this.closeDropdown);
    }
  };
  </script>
  
  <style scoped>
  .month-switcher {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 100;
  }
  
  .month-dropdown {
    position: relative;
  }
  
  .month-button {
    background-color: #f8f9fa;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #42b983;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 120px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    transition: all 0.2s;
  }
  
  .month-button:hover {
    background-color: #f1f3f5;
    border-color: #dde1e6;
  }
  
  .dropdown-arrow {
    border: solid #42b983;
    border-width: 0 2px 2px 0;
    display: inline-block;
    padding: 3px;
    margin-left: 8px;
    transform: rotate(45deg);
    transition: transform 0.2s;
  }
  
  .month-options {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 4px;
    background-color: white;
    border: 1px solid #e9ecef;
    border-radius: 6px;
    width: 150px;
    max-height: 300px;
    overflow-y: auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 101;
  }
  
  .month-option {
    padding: 10px 16px;
    cursor: pointer;
    transition: background-color 0.2s;
  }
  
  .month-option:hover {
    background-color: #f1f3f5;
  }
  
  .month-option.selected {
    background-color: #e6f7f0;
    color: #42b983;
    font-weight: 500;
  }
  
  /* Custom scrollbar for the dropdown */
  .month-options::-webkit-scrollbar {
    width: 6px;
  }
  
  .month-options::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  
  .month-options::-webkit-scrollbar-thumb {
    background: #ccc;
    border-radius: 3px;
  }
  
  .month-options::-webkit-scrollbar-thumb:hover {
    background: #bbb;
  }
  </style>