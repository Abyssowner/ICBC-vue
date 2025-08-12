<template>
  <div class="home-container">
    <!-- 科技感背景 -->
    <div class="tech-background">
      <div class="digital-rain" ref="digitalRain"></div>
      <div class="glow-overlay"></div>
      <div class="grid-overlay"></div>
      <div class="radial-gradient"></div>
    </div>
    
    <!-- 浮动元素 -->
    <div class="floating-elements">
      <div class="floating-circle" v-for="i in 8" :key="i"></div>
      <div class="floating-square" v-for="i in 6" :key="i+8"></div>
    </div>
    
    <div class="content">
      <div class="title-section">
        <h1 class="cyber-title">
          <span class="glitch-text" data-text="银行数据分析平台">银行数据分析平台</span>
        </h1>
        <p class="intro" ref="typewriter">全面的银行数据可视化与分析工具</p>
        
        <div class="scanner-line"></div>
      </div>
      
      <div class="feature-cards" ref="cardsContainer">
        <div class="feature-card" 
             @click="navigateTo('/excel-charts')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-chart-line"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>Excel图表分析</h3>
            <p>上传Excel文件，自动生成多种图表</p>
            <button class="card-btn">
              <span>进入分析</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="feature-card" 
             @click="navigateTo('/branch-comparison')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-balance-scale"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>支行绩效对比</h3>
            <p>对比分析不同支行的关键业绩指标</p>
            <button class="card-btn">
              <span>查看对比</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="feature-card" 
             @click="navigateTo('/private-banking')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-user-tie"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>私银客户发展分析</h3>
            <p>全面分析私银客户增长、资产变化与签约情况</p>
            <button class="card-btn">
              <span>进入分析</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="feature-card" 
             @click="navigateTo('/banking-analysis-dashboard')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-chart-bar"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>综合业务分析</h3>
            <p>一站式查看支行业绩对比和私银客户发展分析</p>
            <button class="card-btn">
              <span>进入分析</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="feature-card" 
             @click="navigateTo('/key-customers')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-users"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>重点客户分析</h3>
            <p>跟踪企业家客户分布、降级趋势与私银产品销售情况</p>
            <button class="card-btn">
              <span>查看分析</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
        
        <div class="feature-card" 
             @click="navigateTo('/venue-reservation')"
             @mousemove="handleCardMouseMove"
             data-tilt>
          <div class="card-glow"></div>
          <div class="card-content">
            <div class="icon-container">
              <i class="fas fa-calendar-alt"></i>
              <div class="icon-ring"></div>
            </div>
            <h3>场地预约日历</h3>
            <p>查看和管理场地预约情况，支持按权限进行场地预约</p>
            <button class="card-btn">
              <span>预约管理</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 鼠标跟踪光效 -->
    <div class="cursor-glow" ref="cursorGlow"></div>
  </div>
</template>

<button @click="enterDashboardScreen" class="dashboard-btn">
  进入大屏展示
</button>

<script>
export default {
  name: 'HomeView',
  data() {
    return {
      typewriterText: '全面的银行数据可视化与分析工具',
      typingSpeed: 100
    }
  },
  methods: {
    enterDashboardScreen() {
      this.$router.push('/dashboard-screen');
    },
    navigateTo(path) {
      this.$router.push(path);
    },
    
    // 全局鼠标移动处理 - 只更新光标位置
    handleMouseMove(e) {
      // 鼠标追踪光晕效果
      const cursorGlow = this.$refs.cursorGlow;
      if (cursorGlow) {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
    },
    
    // 卡片特定的鼠标移动处理
    handleCardMouseMove(e) {
      if (!e.currentTarget) return;
      
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const glow = card.querySelector('.card-glow');
      if (glow) {
        glow.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(80, 210, 240, 0.4) 0%, rgba(80, 210, 240, 0) 70%)`;
      }
    },
    
    // 打字机效果
    typewriterEffect() {
      const el = this.$refs.typewriter;
      if (!el) return;
      
      const text = this.typewriterText;
      let i = 0;
      
      el.textContent = '';
      
      const typing = setInterval(() => {
        if (i < text.length) {
          el.textContent += text.charAt(i);
          i++;
        } else {
          clearInterval(typing);
        }
      }, this.typingSpeed);
    },
    
    // 初始化数字雨效果
    initDigitalRain() {
      const container = this.$refs.digitalRain;
      if (!container) return;
      
      const canvas = document.createElement('canvas');
      container.appendChild(canvas);
      
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      const characters = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
      const columns = Math.floor(canvas.width / 20);
      const drops = [];
      
      // 初始化雨滴位置
      for (let i = 0; i < columns; i++) {
        drops[i] = Math.floor(Math.random() * -100);
      }
      
      // 绘制数字雨
      function draw() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '15px monospace';
        
        for (let i = 0; i < drops.length; i++) {
          // 随机字符
          const text = characters.charAt(Math.floor(Math.random() * characters.length));
          
          // 计算渐变颜色
          const gradient = ctx.createLinearGradient(0, drops[i] * 20, 0, drops[i] * 20 + 20);
          gradient.addColorStop(0, 'rgba(0, 255, 170, 0.8)');
          gradient.addColorStop(1, 'rgba(0, 200, 255, 0.3)');
          
          ctx.fillStyle = gradient;
          ctx.fillText(text, i * 20, drops[i] * 20);
          
          // 更新雨滴位置
          if (drops[i] * 20 > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i]++;
        }
        
        requestAnimationFrame(draw);
      }
      
      draw();
      
      // 响应窗口大小变化
      window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      });
    },
    
    // 初始化3D倾斜效果
    init3DTilt() {
      const cards = document.querySelectorAll('[data-tilt]');
      
      cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          
          const rotateY = ((x - centerX) / centerX) * 10;
          const rotateX = ((centerY - y) / centerY) * 10;
          
          card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
      });
    },
    
    // 初始化浮动元素
    initFloatingElements() {
      const floatingCircles = document.querySelectorAll('.floating-circle');
      const floatingSquares = document.querySelectorAll('.floating-square');
      
      floatingCircles.forEach((circle, index) => {
        const size = 20 + Math.random() * 40;
        const duration = 15 + Math.random() * 20;
        const delay = Math.random() * 5;
        const opacity = 0.1 + Math.random() * 0.3;
        
        circle.style.width = `${size}px`;
        circle.style.height = `${size}px`;
        circle.style.left = `${Math.random() * 100}vw`;
        circle.style.top = `${Math.random() * 100}vh`;
        circle.style.animationDuration = `${duration}s`;
        circle.style.animationDelay = `${delay}s`;
        circle.style.opacity = opacity;
      });
      
      floatingSquares.forEach((square, index) => {
        const size = 15 + Math.random() * 30;
        const duration = 20 + Math.random() * 20;
        const delay = Math.random() * 5;
        const opacity = 0.05 + Math.random() * 0.2;
        const rotation = Math.random() * 360;
        
        square.style.width = `${size}px`;
        square.style.height = `${size}px`;
        square.style.left = `${Math.random() * 100}vw`;
        square.style.top = `${Math.random() * 100}vh`;
        square.style.animationDuration = `${duration}s`;
        square.style.animationDelay = `${delay}s`;
        square.style.opacity = opacity;
        square.style.transform = `rotate(${rotation}deg)`;
      });
    },
  },
  mounted() {
    // 设置深色背景
    this.setDarkBackground();
    
    // 初始化各种特效
    this.initDigitalRain();
    this.typewriterEffect();
    this.init3DTilt();
    this.initFloatingElements();
    
    // 鼠标移动监听 - 全局处理光标效果
    document.addEventListener('mousemove', this.handleMouseMove);
    
    // 添加滚动时的视差效果
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset || document.documentElement.scrollTop;
      if (this.$refs.cardsContainer) {
        this.$refs.cardsContainer.style.transform = `translateY(${scrolled * 0.1}px)`;
      }
    });
  },
  beforeDestroy() {
    // 清理事件监听器
    document.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('scroll', () => {});
  }
}
</script>

<!-- 全局样式，不使用scoped属性 -->
<style>
body, html {
  margin: 0 !important;
  padding: 0 !important;
  background-color: #030812 !important;
  color: #ffffff !important;
  min-height: 100vh !important;
  overflow-x: hidden !important;
}

#app {
  background-color: #030812 !important;
  min-height: 100vh !important;
}
</style>

<style scoped>
@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(5deg); }
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.1); }
}

@keyframes scan {
  0% { top: 0; }
  100% { top: 100%; }
}

@keyframes glitch {
  0% { text-shadow: 0.05em 0 0 rgba(255,0,0,0.75), -0.05em -0.025em 0 rgba(0,255,0,0.75), -0.025em 0.05em 0 rgba(0,0,255,0.75); }
  14% { text-shadow: 0.05em 0 0 rgba(255,0,0,0.75), -0.05em -0.025em 0 rgba(0,255,0,0.75), -0.025em 0.05em 0 rgba(0,0,255,0.75); }
  15% { text-shadow: -0.05em -0.025em 0 rgba(255,0,0,0.75), 0.025em 0.025em 0 rgba(0,255,0,0.75), -0.05em -0.05em 0 rgba(0,0,255,0.75); }
  49% { text-shadow: -0.05em -0.025em 0 rgba(255,0,0,0.75), 0.025em 0.025em 0 rgba(0,255,0,0.75), -0.05em -0.05em 0 rgba(0,0,255,0.75); }
  50% { text-shadow: 0.025em 0.05em 0 rgba(255,0,0,0.75), 0.05em 0 0 rgba(0,255,0,0.75), 0 -0.05em 0 rgba(0,0,255,0.75); }
  99% { text-shadow: 0.025em 0.05em 0 rgba(255,0,0,0.75), 0.05em 0 0 rgba(0,255,0,0.75), 0 -0.05em 0 rgba(0,0,255,0.75); }
  100% { text-shadow: -0.025em 0 0 rgba(255,0,0,0.75), -0.025em -0.025em 0 rgba(0,255,0,0.75), -0.025em -0.05em 0 rgba(0,0,255,0.75); }
}

.home-container {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  padding: 20px;
}

/* 高级科技背景 */
.tech-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  background: linear-gradient(135deg, #081021 0%, #03080f 100%);
  overflow: hidden;
}

.digital-rain {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0.5;
}

.glow-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 50% 0%, rgba(0, 150, 255, 0.15) 0%, rgba(0, 0, 0, 0) 70%),
              radial-gradient(circle at 10% 80%, rgba(0, 255, 170, 0.15) 0%, rgba(0, 0, 0, 0) 70%);
}

.grid-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(0, 150, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 150, 255, 0.1) 1px, transparent 1px);
  background-size: 30px 30px;
  background-position: center center;
}

.radial-gradient {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.8) 100%);
}

/* 浮动元素 */
.floating-elements {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
}

.floating-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(0, 200, 255, 0.3) 0%, rgba(0, 255, 170, 0.1) 100%);
  animation: float 20s infinite ease-in-out;
  filter: blur(5px);
}

.floating-square {
  position: absolute;
  background: linear-gradient(135deg, rgba(0, 255, 170, 0.2) 0%, rgba(0, 200, 255, 0.1) 100%);
  animation: float 25s infinite ease-in-out alternate;
  filter: blur(3px);
}

/* 鼠标光效 */
.cursor-glow {
  position: fixed;
  top: 0;
  left: 0;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(0, 255, 170, 0.6) 0%, rgba(0, 200, 255, 0) 70%);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1000;
  mix-blend-mode: screen;
  filter: blur(5px);
}

/* 内容样式 */
.content {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
}

.title-section {
  text-align: center;
  margin-bottom: 60px;
  padding: 60px 0;
  position: relative;
}

.cyber-title {
  font-size: 4rem;
  color: #ffffff;
  margin-bottom: 20px;
  text-transform: uppercase;
  font-weight: 800;
  letter-spacing: 2px;
  position: relative;
}

.glitch-text {
  position: relative;
  display: inline-block;
  animation: glitch 2.5s infinite;
}

.glitch-text::before,
.glitch-text::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  clip: rect(0, 0, 0, 0);
}

.glitch-text::before {
  left: 2px;
  text-shadow: -1px 0 #00ffaa;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim 5s infinite linear alternate-reverse;
}

.glitch-text::after {
  left: -2px;
  text-shadow: -1px 0 #00aeff;
  clip: rect(44px, 450px, 56px, 0);
  animation: glitch-anim2 5s infinite linear alternate-reverse;
}

@keyframes glitch-anim {
  0% { clip: rect(78px, 9999px, 15px, 0); }
  5% { clip: rect(28px, 9999px, 73px, 0); }
  10% { clip: rect(65px, 9999px, 5px, 0); }
  15% { clip: rect(93px, 9999px, 100px, 0); }
  20% { clip: rect(0px, 9999px, 66px, 0); }
  25% { clip: rect(96px, 9999px, 78px, 0); }
  30% { clip: rect(14px, 9999px, 97px, 0); }
  35% { clip: rect(32px, 9999px, 35px, 0); }
  40% { clip: rect(60px, 9999px, 73px, 0); }
  45% { clip: rect(2px, 9999px, 27px, 0); }
  50% { clip: rect(18px, 9999px, 34px, 0); }
  55% { clip: rect(65px, 9999px, 12px, 0); }
  60% { clip: rect(89px, 9999px, 80px, 0); }
  65% { clip: rect(56px, 9999px, 39px, 0); }
  70% { clip: rect(32px, 9999px, 33px, 0); }
  75% { clip: rect(91px, 9999px, 72px, 0); }
  80% { clip: rect(2px, 9999px, 64px, 0); }
  85% { clip: rect(31px, 9999px, 95px, 0); }
  90% { clip: rect(49px, 9999px, 46px, 0); }
  95% { clip: rect(36px, 9999px, 56px, 0); }
  100% { clip: rect(14px, 9999px, 87px, 0); }
}

@keyframes glitch-anim2 {
  0% { clip: rect(12px, 9999px, 52px, 0); }
  5% { clip: rect(82px, 9999px, 82px, 0); }
  10% { clip: rect(81px, 9999px, 81px, 0); }
  15% { clip: rect(32px, 9999px, 56px, 0); }
  20% { clip: rect(62px, 9999px, 78px, 0); }
  25% { clip: rect(24px, 9999px, 66px, 0); }
  30% { clip: rect(24px, 9999px, 81px, 0); }
  35% { clip: rect(88px, 9999px, 17px, 0); }
  40% { clip: rect(98px, 9999px, 33px, 0); }
  45% { clip: rect(75px, 9999px, 61px, 0); }
  50% { clip: rect(37px, 9999px, 99px, 0); }
  55% { clip: rect(8px, 9999px, 3px, 0); }
  60% { clip: rect(69px, 9999px, 90px, 0); }
  65% { clip: rect(31px, 9999px, 55px, 0); }
  70% { clip: rect(80px, 9999px, 70px, 0); }
  75% { clip: rect(80px, 9999px, 87px, 0); }
  80% { clip: rect(62px, 9999px, 23px, 0); }
  85% { clip: rect(59px, 9999px, 88px, 0); }
  90% { clip: rect(54px, 9999px, 20px, 0); }
  95% { clip: rect(91px, 9999px, 93px, 0); }
  100% { clip: rect(53px, 9999px, 37px, 0); }
}

.intro {
  font-size: 22px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 20px;
  text-shadow: 0 0 10px rgba(0, 255, 170, 0.5);
  position: relative;
  display: inline-block;
}

.scanner-line {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(90deg, 
    rgba(0, 255, 170, 0) 0%, 
    rgba(0, 255, 170, 0.8) 50%, 
    rgba(0, 255, 170, 0) 100%);
  box-shadow: 0 0 10px rgba(0, 255, 170, 0.5);
  animation: scan 4s infinite alternate;
  opacity: 0.7;
}

.feature-cards {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
  margin-top: 40px;
  will-change: transform;
}

.feature-card {
  position: relative;
  width: 320px;
  height: 320px;
  cursor: pointer;
  perspective: 1000px;
  transform-style: preserve-3d;
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 15px;
  z-index: 1;
  opacity: 0;
  transition: opacity 0.3s;
  pointer-events: none;
}

.feature-card:hover .card-glow {
  opacity: 1;
}

.card-content {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2),
              0 0 20px rgba(0, 200, 255, 0.2),
              inset 0 0 15px rgba(0, 200, 255, 0.05);
  padding: 30px;
  text-align: center;
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  overflow: hidden;
  z-index: 2;
}

.feature-card:hover .card-content {
  border-color: rgba(0, 255, 170, 0.5);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3),
              0 0 30px rgba(0, 255, 170, 0.3),
              inset 0 0 20px rgba(0, 255, 170, 0.1);
}

.feature-card::before {
  content: '';
  position: absolute;
  top: -5px;
  left: -5px;
  right: -5px;
  bottom: -5px;
  background: linear-gradient(45deg, 
    rgba(0, 255, 170, 0) 0%, 
    rgba(0, 255, 170, 0.3) 50%, 
    rgba(0, 200, 255, 0.3) 100%);
  border-radius: 20px;
  z-index: 0;
  opacity: 0;
  transition: opacity 0.3s;
}

.feature-card:hover::before {
  opacity: 1;
  animation: pulse 2s infinite;
}

.icon-container {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon {
  font-size: 40px;
  color: #ffffff;
  background: linear-gradient(135deg, #00ffaa, #00aeff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
  z-index: 2;
}

.icon-ring {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 2px solid rgba(0, 255, 170, 0.3);
  box-shadow: 0 0 15px rgba(0, 255, 170, 0.3);
  animation: pulse 3s infinite;
}

.feature-card h3 {
  font-size: 24px;
  margin-bottom: 15px;
  color: #ffffff;
  position: relative;
  text-shadow: 0 0 5px rgba(0, 200, 255, 0.5);
}

.feature-card h3::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 2px;
  background: linear-gradient(90deg, rgba(0, 255, 170, 0.5), rgba(0, 200, 255, 0.5));
  border-radius: 3px;
  box-shadow: 0 0 8px rgba(0, 255, 170, 0.5);
}

.feature-card p {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 25px;
  line-height: 1.6;
}

.card-btn {
  background: linear-gradient(45deg, rgba(0, 255, 170, 0.7), rgba(0, 200, 255, 0.7));
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 30px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 5px 15px rgba(0, 200, 255, 0.3);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}

.card-btn span {
  z-index: 2;
  margin-right: 8px;
}

.card-btn i {
  margin-left: 5px;
  transition: transform 0.3s;
  z-index: 2;
}

.card-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.7s;
}

.card-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(0, 255, 170, 0.4);
}

.card-btn:hover i {
  transform: translateX(5px);
}

.card-btn:hover::before {
  left: 100%;
}

@media (max-width: 768px) {
  .cyber-title {
    font-size: 2.5rem;
  }
  
  .intro {
    font-size: 18px;
  }
  
  .feature-card {
    width: 100%;
    max-width: 350px;
    height: auto;
    min-height: 300px;
  }
  
  .home-container {
    cursor: auto; /* 在移动设备上启用默认光标 */
  }
  
  .cursor-glow {
    display: none; /* 在移动设备上隐藏鼠标光效 */
  }
}
</style>