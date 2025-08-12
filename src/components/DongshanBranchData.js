/**
 * 东山支行及下属网点和客户经理虚拟数据
 */
export default {
  // 东山支行基本信息
  branchInfo: {
    id: 'dongshan',
    name: '东山支行',
    code: 'DS001',
    address: '广州市越秀区东风东路761号',
    phone: '020-87654321',
    manager: '陈志强',
    establishedYear: 1998,
    employeeCount: 156,
    aum: 43800, // 资产管理规模(万元)
    vipCustomers: 285, // VIP客户数
    growthRate: 15.3, // 年增长率(%)
  },
  
  // 东山支行下属网点列表
  outlets: [
    { 
      id: 'ds01', 
      name: '东山支行营业室', 
      code: 'DS001-01',
      address: '广州市越秀区东风东路761号1楼',
      manager: '林明辉', 
      phone: '020-87654322',
      establishedYear: 1998,
      keyCustomers: 48, 
      aumTotal: 8650, // 总AUM(万元)
      aumGrowth: 15.3, // AUM增长率(%)
      performanceIndex: 94, // 业绩指数
      staffCount: 12, // 员工数量
      keyMetrics: {
        productSales: 465, // 产品销售额(万元)
        newCustomers: 25, // 新增客户数
        customerSatisfaction: 93 // 客户满意度(%)
      }
    },
    { 
      id: 'ds02', 
      name: '东山庙前直街支行', 
      code: 'DS001-02',
      address: '广州市越秀区庙前直街78号',
      manager: '李雯雯', 
      phone: '020-87651234',
      establishedYear: 2005,
      keyCustomers: 39, 
      aumTotal: 6820, 
      aumGrowth: 12.1, 
      performanceIndex: 87,
      staffCount: 9,
      keyMetrics: {
        productSales: 390,
        newCustomers: 19,
        customerSatisfaction: 90
      }
    },
    { 
      id: 'ds03', 
      name: '东山农林下路支行', 
      code: 'DS001-03',
      address: '广州市越秀区农林下路12号',
      manager: '王建国', 
      phone: '020-87657890',
      establishedYear: 2003,
      keyCustomers: 42, 
      aumTotal: 7350, 
      aumGrowth: 13.8, 
      performanceIndex: 89,
      staffCount: 10,
      keyMetrics: {
        productSales: 425,
        newCustomers: 22,
        customerSatisfaction: 91
      }
    },
    { 
      id: 'ds04', 
      name: '东山署前路支行', 
      code: 'DS001-04',
      address: '广州市越秀区署前路45号',
      manager: '张丽华', 
      phone: '020-87653456',
      establishedYear: 2008,
      keyCustomers: 35, 
      aumTotal: 5950, 
      aumGrowth: 10.2, 
      performanceIndex: 82,
      staffCount: 8,
      keyMetrics: {
        productSales: 340,
        newCustomers: 17,
        customerSatisfaction: 88
      }
    },
    { 
      id: 'ds05', 
      name: '东山龟岗大道支行', 
      code: 'DS001-05',
      address: '广州市越秀区龟岗大道125号',
      manager: '刘明辉', 
      phone: '020-87659876',
      establishedYear: 2001,
      keyCustomers: 45, 
      aumTotal: 7980, 
      aumGrowth: 14.5, 
      performanceIndex: 91,
      staffCount: 11,
      keyMetrics: {
        productSales: 450,
        newCustomers: 24,
        customerSatisfaction: 92
      }
    },
    { 
      id: 'ds06', 
      name: '东山五羊新城支行', 
      code: 'DS001-06',
      address: '广州市越秀区五羊新城广场B座12号',
      manager: '赵琳娜', 
      phone: '020-87652345',
      establishedYear: 2010,
      keyCustomers: 52, 
      aumTotal: 9250, 
      aumGrowth: 17.8, 
      performanceIndex: 96,
      staffCount: 13,
      keyMetrics: {
        productSales: 520,
        newCustomers: 29,
        customerSatisfaction: 95
      }
    },
    { 
      id: 'ds07', 
      name: '东山中山二路支行', 
      code: 'DS001-07',
      address: '广州市越秀区中山二路34号',
      manager: '钱俊杰', 
      phone: '020-87658765',
      establishedYear: 2012,
      keyCustomers: 37, 
      aumTotal: 5420, 
      aumGrowth: 9.6, 
      performanceIndex: 79,
      staffCount: 7,
      keyMetrics: {
        productSales: 310,
        newCustomers: 15,
        customerSatisfaction: 87
      }
    },
    { 
      id: 'ds08', 
      name: '东山达道路支行', 
      code: 'DS001-08',
      address: '广州市越秀区达道路89号',
      manager: '孙艺萍', 
      phone: '020-87656543',
      establishedYear: 2006,
      keyCustomers: 41, 
      aumTotal: 7180, 
      aumGrowth: 12.9, 
      performanceIndex: 85,
      staffCount: 9,
      keyMetrics: {
        productSales: 405,
        newCustomers: 21,
        customerSatisfaction: 89
      }
    },
    { 
      id: 'ds09', 
      name: '东山共和西路支行', 
      code: 'DS001-09',
      address: '广州市越秀区共和西路67号',
      manager: '周建华', 
      phone: '020-87654567',
      establishedYear: 2014,
      keyCustomers: 33, 
      aumTotal: 4980, 
      aumGrowth: 8.4, 
      performanceIndex: 76,
      staffCount: 6,
      keyMetrics: {
        productSales: 290,
        newCustomers: 14,
        customerSatisfaction: 86
      }
    },
    { 
      id: 'ds10', 
      name: '东山寺右南路支行', 
      code: 'DS001-10',
      address: '广州市越秀区寺右南路112号',
      manager: '吴婷婷', 
      phone: '020-87657654',
      establishedYear: 2009,
      keyCustomers: 38, 
      aumTotal: 6580, 
      aumGrowth: 11.7, 
      performanceIndex: 83,
      staffCount: 8,
      keyMetrics: {
        productSales: 365,
        newCustomers: 18,
        customerSatisfaction: 90
      }
    },
    { 
      id: 'ds11', 
      name: '东山新河浦支行', 
      code: 'DS001-11',
      address: '广州市越秀区新河浦路55号',
      manager: '郑阳阳', 
      phone: '020-87650987',
      establishedYear: 2015,
      keyCustomers: 29, 
      aumTotal: 4250, 
      aumGrowth: 7.2, 
      performanceIndex: 72,
      staffCount: 5,
      keyMetrics: {
        productSales: 260,
        newCustomers: 12,
        customerSatisfaction: 85
      }
    }
  ],
  
  // 客户经理列表
  managers: [
    {
      id: 'mgr001',
      name: '王明',
      outletId: 'ds01',
      avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
      position: '高级客户经理',
      phone: '13812345678',
      email: 'wangming@example.com',
      startYear: 2012,
      keyCustomers: 14,
      newCustomers: 8,
      productSales: 135,
      aum: 2850,
      growth: 16.2,
      performanceIndex: 93,
      targetCompletion: 97,
      specialization: '私人财富管理'
    },
    {
      id: 'mgr002',
      name: '李红',
      outletId: 'ds01',
      avatar: 'https://randomuser.me/api/portraits/women/42.jpg',
      position: '资深客户经理',
      phone: '13823456789',
      email: 'lihong@example.com',
      startYear: 2015,
      keyCustomers: 11,
      newCustomers: 6,
      productSales: 110,
      aum: 2350,
      growth: 14.5,
      performanceIndex: 89,
      targetCompletion: 92,
      specialization: '投资咨询'
    },
    {
      id: 'mgr003',
      name: '张伟',
      outletId: 'ds02',
      avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
      position: '高级客户经理',
      phone: '13834567890',
      email: 'zhangwei@example.com',
      startYear: 2013,
      keyCustomers: 12,
      newCustomers: 7,
      productSales: 115,
      aum: 2480,
      growth: 13.8,
      performanceIndex: 88,
      targetCompletion: 90,
      specialization: '企业家服务'
    },
    {
      id: 'mgr004',
      name: '刘芳',
      outletId: 'ds02',
      avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
      position: '客户经理',
      phone: '13845678901',
      email: 'liufang@example.com',
      startYear: 2017,
      keyCustomers: 9,
      newCustomers: 5,
      productSales: 95,
      aum: 1980,
      growth: 11.2,
      performanceIndex: 82,
      targetCompletion: 85,
      specialization: '家族信托'
    },
    {
      id: 'mgr005',
      name: '陈强',
      outletId: 'ds03',
      avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
      position: '资深客户经理',
      phone: '13856789012',
      email: 'chenqiang@example.com',
      startYear: 2014,
      keyCustomers: 13,
      newCustomers: 8,
      productSales: 125,
      aum: 2650,
      growth: 15.3,
      performanceIndex: 91,
      targetCompletion: 95,
      specialization: '保险规划'
    },
    {
      id: 'mgr006',
      name: '赵丽',
      outletId: 'ds04',
      avatar: 'https://randomuser.me/api/portraits/women/32.jpg',
      position: '客户经理',
      phone: '13867890123',
      email: 'zhaoli@example.com',
      startYear: 2018,
      keyCustomers: 8,
      newCustomers: 6,
      productSales: 85,
      aum: 1750,
      growth: 9.8,
      performanceIndex: 79,
      targetCompletion: 82,
      specialization: '资产配置'
    },
    {
      id: 'mgr007',
      name: '钱磊',
      outletId: 'ds05',
      avatar: 'https://randomuser.me/api/portraits/men/62.jpg',
      position: '高级客户经理',
      phone: '13878901234',
      email: 'qianlei@example.com',
      startYear: 2011,
      keyCustomers: 15,
      newCustomers: 9,
      productSales: 145,
      aum: 3050,
      growth: 17.5,
      performanceIndex: 95,
      targetCompletion: 98,
      specialization: '境外投资'
    },
    {
      id: 'mgr008',
      name: '孙慧',
      outletId: 'ds05',
      avatar: 'https://randomuser.me/api/portraits/women/52.jpg',
      position: '资深客户经理',
      phone: '13889012345',
      email: 'sunhui@example.com',
      startYear: 2015,
      keyCustomers: 12,
      newCustomers: 7,
      productSales: 120,
      aum: 2580,
      growth: 14.8,
      performanceIndex: 90,
      targetCompletion: 93,
      specialization: '退休规划'
    },
    {
      id: 'mgr009',
      name: '周鹏',
      outletId: 'ds06',
      avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
      position: '高级客户经理',
      phone: '13890123456',
      email: 'zhoupeng@example.com',
      startYear: 2012,
      keyCustomers: 16,
      newCustomers: 10,
      productSales: 155,
      aum: 3280,
      growth: 18.6,
      performanceIndex: 97,
      targetCompletion: 99,
      specialization: '股权投资'
    },
    {
      id: 'mgr010',
      name: '吴婷',
      outletId: 'ds06',
      avatar: 'https://randomuser.me/api/portraits/women/62.jpg',
      position: '资深客户经理',
      phone: '13901234567',
      email: 'wuting@example.com',
      startYear: 2014,
      keyCustomers: 13,
      newCustomers: 8,
      productSales: 130,
      aum: 2780,
      growth: 16.2,
      performanceIndex: 92,
      targetCompletion: 95,
      specialization: '艺术品投资'
    },
    {
      id: 'mgr011',
      name: '郑阳',
      outletId: 'ds07',
      avatar: 'https://randomuser.me/api/portraits/men/82.jpg',
      position: '客户经理',
      phone: '13912345678',
      email: 'zhengyang@example.com',
      startYear: 2017,
      keyCustomers: 9,
      newCustomers: 5,
      productSales: 90,
      aum: 1850,
      growth: 10.5,
      performanceIndex: 81,
      targetCompletion: 83,
      specialization: '子女教育金'
    },
    {
      id: 'mgr012',
      name: '冯洁',
      outletId: 'ds08',
      avatar: 'https://randomuser.me/api/portraits/women/72.jpg',
      position: '资深客户经理',
      phone: '13923456789',
      email: 'fengjie@example.com',
      startYear: 2013,
      keyCustomers: 11,
      newCustomers: 7,
      productSales: 105,
      aum: 2250,
      growth: 13.4,
      performanceIndex: 87,
      targetCompletion: 90,
      specialization: '税务规划'
    },
    {
      id: 'mgr013',
      name: '蒋辉',
      outletId: 'ds09',
      avatar: 'https://randomuser.me/api/portraits/men/92.jpg',
      position: '客户经理',
      phone: '13934567890',
      email: 'jianghui@example.com',
      startYear: 2018,
      keyCustomers: 8,
      newCustomers: 4,
      productSales: 80,
      aum: 1680,
      growth: 9.2,
      performanceIndex: 78,
      targetCompletion: 80,
      specialization: '房产投资'
    },
    {
      id: 'mgr014',
      name: '韩梅',
      outletId: 'ds10',
      avatar: 'https://randomuser.me/api/portraits/women/82.jpg',
      position: '资深客户经理',
      phone: '13945678901',
      email: 'hanmei@example.com',
      startYear: 2015,
      keyCustomers: 10,
      newCustomers: 6,
      productSales: 100,
      aum: 2150,
      growth: 12.8,
      performanceIndex: 84,
      targetCompletion: 87,
      specialization: '养老规划'
    },
    {
      id: 'mgr015',
      name: '杨帆',
      outletId: 'ds11',
      avatar: 'https://randomuser.me/api/portraits/men/12.jpg',
      position: '客户经理',
      phone: '13956789012',
      email: 'yangfan@example.com',
      startYear: 2019,
      keyCustomers: 7,
      newCustomers: 4,
      productSales: 75,
      aum: 1520,
      growth: 8.5,
      performanceIndex: 76,
      targetCompletion: 79,
      specialization: '债券投资'
    }
  ],
  
  // 客户数据 - 分档客户数量
  customerSegments: {
    high600w: 85, // 月日均600万企业家
    mid400to600w: 132, // 400-600万企业家
    below400w: 178, // 400万以下企业家
    reached600w: 38, // 上月时点曾达600万
    sixHighCustomers: 26 // 六高客户
  },
  
  // 东山支行产品销售数据
  productPerformance: {
    // 私银遴选余额趋势数据(单位:亿元)
    selectionBalance: [42.5, 44.3, 47.8, 50.6, 53.7, 58.3, 60.2, 63.5, 66.1, 69.6, 72.2, 75.5],
    selectionGrowthRate: [2.1, 4.5, 7.0, 12.3, 15.8, 18.2, 22.6, 25.1, 28.7, 32.5, 35.2, 38.8],
    
    // 私银理财余额趋势数据(单位:亿元)
    wealthBalance: [65.8, 68.3, 71.6, 74.7, 78.5, 83.8, 87.3, 91.9, 95.4, 99.1, 103.7, 108.9],
    wealthGrowthRate: [1.8, 3.5, 6.8, 10.2, 14.5, 17.8, 20.3, 24.8, 28.5, 32.1, 35.8, 39.2],
    
    // 降级客户数量分布
    downgradedCustomers: [15, 22, 35, 43, 51]
  },
  
  // 获取各网点的客户经理列表
  getManagersByOutlet(outletId) {
    return this.managers.filter(manager => manager.outletId === outletId);
  },
  
  // 获取顶级绩效的客户经理
  getTopPerformingManagers(count = 5) {
    return [...this.managers]
      .sort((a, b) => b.performanceIndex - a.performanceIndex)
      .slice(0, count);
  }
};