// Fancy Pants Adventure Website JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on links
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // FAQ functionality
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        if (question) {
            question.addEventListener('click', function() {
                // Close other FAQ items
                faqItems.forEach(otherItem => {
                    if (otherItem !== item && otherItem.classList.contains('active')) {
                        otherItem.classList.remove('active');
                    }
                });
                
                // Toggle current FAQ item
                item.classList.toggle('active');
            });
        }
    });

    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.header');
    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', function() {
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 100) {
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        }
        
        lastScrollY = currentScrollY;
    });

    // Optimized fast game loading
    let gameLoadStartTime = 0;
    let isGameLoading = false; // 添加状态锁
    let gameLoadingTimeouts = []; // 存储所有超时ID
    
    const loadingMessages = [
        "Preparing stick figure adventure...",
        "Loading smooth animations...",
        "Setting up physics engine...",
        "Preparing platformer levels...",
        "Almost ready to play!",
        "Loading complete!"
    ];

    // Preload critical resources immediately
    // 游戏可用性检测
    function checkGameAvailability() {
        return new Promise((resolve) => {
            const testImg = new Image();
            testImg.onload = () => resolve(true);
            testImg.onerror = () => resolve(false);
            testImg.src = 'https://games.crazygames.com/favicon.ico?' + Date.now();
            
            // 超时检测
            setTimeout(() => resolve(false), 5000);
        });
    }

    // iframe错误检测
    function checkIframeError(iframe) {
        try {
            // 尝试检测iframe是否被阻止
            const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
            return false;
        } catch (e) {
            // 如果出现跨域错误，说明iframe被安全策略阻止
            if (e.name === 'SecurityError' || e.message.includes('X-Frame-Options') || e.message.includes('frame')) {
                return true;
            }
            return false;
        }
    }

    // 游戏消息处理
    function handleGameMessage(event) {
        // 只处理来自游戏域的消息
        if (event.origin.includes('crazygames.com')) {
            console.log('🎮 Game message:', event.data);
            
            if (event.data.type === 'gameLoaded') {
                showQuickMessage('🎮 游戏已完全加载！', 'success');
            }
        }
    }

    function preloadGameResources() {
        // Create preconnect links for faster DNS/connection
        const links = [
            { rel: 'preconnect', href: 'https://games.crazygames.com' },
            { rel: 'dns-prefetch', href: 'https://games.crazygames.com' },
            { rel: 'preconnect', href: 'https://images.crazygames.com' },
            { rel: 'dns-prefetch', href: 'https://images.crazygames.com' }
        ];

        links.forEach(linkConfig => {
            const link = document.createElement('link');
            link.rel = linkConfig.rel;
            link.href = linkConfig.href;
            link.crossOrigin = 'anonymous';
            document.head.appendChild(link);
        });

        // Preload the game URL in background
        const warmupIframe = document.createElement('iframe');
        warmupIframe.style.display = 'none';
        warmupIframe.style.width = '1px';
        warmupIframe.style.height = '1px';
        warmupIframe.style.position = 'absolute';
        warmupIframe.style.top = '-9999px';
        warmupIframe.src = 'about:blank';
        document.body.appendChild(warmupIframe);

        // Pre-warm the connection
        setTimeout(() => {
            warmupIframe.src = 'https://games.crazygames.com/favicon.ico';
            setTimeout(() => {
                if (warmupIframe.parentNode) {
                    warmupIframe.parentNode.removeChild(warmupIframe);
                }
            }, 2000);
        }, 500);
    }

    // Call preload immediately
    preloadGameResources();

    // 清理所有游戏加载相关的定时器
    function clearGameLoadingTimeouts() {
        gameLoadingTimeouts.forEach(timeoutId => {
            clearTimeout(timeoutId);
            clearInterval(timeoutId);
        });
        gameLoadingTimeouts = [];
    }

    // 重置游戏容器状态
    function resetGameContainer() {
        const gameContainer = document.getElementById('gameContainer');
        const placeholder = document.getElementById('game-placeholder');
        const loadingDiv = document.getElementById('game-loading');
        const iframe = document.getElementById('game-iframe');
        
        if (!gameContainer) return;
        
        // 清理所有定时器
        clearGameLoadingTimeouts();
        
        // 移除错误界面
        const errorDiv = gameContainer.querySelector('.game-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        
        // 重置游戏容器的原始结构
        if (!placeholder || !loadingDiv || !iframe) {
            gameContainer.innerHTML = `
                <div class="game-frame">
                    <div class="game-placeholder" id="game-placeholder">
                        <div class="placeholder-content">
                            <div class="game-icon">🎮</div>
                            <h3>Fancy Pants Adventure</h3>
                            <p>Click to start playing the legendary stick figure platformer</p>
                            <button class="load-game-btn" onclick="loadGameFast()">
                                🚀 Play Game
                            </button>
                            <div class="game-info">
                                <small>⚡ Optimized Loading • 🆓 Free to Play • 🎯 No Registration</small>
                            </div>
                        </div>
                    </div>
                    <div id="game-loading" style="display: none;">
                        <div class="loading-content">
                            <div class="loading-spinner"></div>
                            <h3>Loading Fancy Pants Adventure...</h3>
                            <div class="loading-progress">
                                <div class="progress-bar" id="progress-bar"></div>
                            </div>
                            <p class="loading-status" id="loading-status">Initializing game...</p>
                            <div class="loading-tips">
                                <p><strong>💡 Controls:</strong> Arrow keys to move, S to jump, Up to enter doors</p>
                            </div>
                        </div>
                    </div>
                    <iframe id="game-iframe" style="display: none; width: 100%; height: 600px; border: none; border-radius: 8px;" allowfullscreen></iframe>
                </div>
            `;
        } else {
            // 重置现有元素状态
            placeholder.style.display = 'block';
            loadingDiv.style.display = 'none';
            iframe.style.display = 'none';
            iframe.src = '';
            
            const progressBar = document.getElementById('progress-bar');
            if (progressBar) progressBar.style.width = '0%';
            
            const loadingStatus = document.getElementById('loading-status');
            if (loadingStatus) loadingStatus.textContent = 'Initializing...';
        }
        
        gameContainer.className = 'game-container';
    }

    // Fast game loading function
    window.loadGameFast = function() {
        // 防止重复调用
        if (isGameLoading) {
            console.log('🎮 游戏已在加载中，忽略重复调用');
            showQuickMessage('游戏正在加载中，请稍候...', 'warning');
            return;
        }
        
        isGameLoading = true;
        gameLoadStartTime = Date.now();
        
        const placeholder = document.getElementById('game-placeholder');
        const loadingDiv = document.getElementById('game-loading');
        const iframe = document.getElementById('game-iframe');
        const progressBar = document.getElementById('progress-bar');
        const loadingStatus = document.getElementById('loading-status');
        
        if (!placeholder || !loadingDiv || !iframe) {
            isGameLoading = false;
            return;
        }

        console.log('🎮 开始快速加载游戏...');

        // 先检测游戏可用性
        checkGameAvailability().then(isAvailable => {
            if (!isGameLoading) return; // 如果状态已改变，退出
            
            if (!isAvailable) {
                isGameLoading = false;
                showGameError('游戏服务当前不可用，可能正在维护中');
                return;
            }

            // Hide placeholder, show loading
            placeholder.style.display = 'none';
            loadingDiv.style.display = 'flex';
            
            // Start progress animation
            let progress = 0;
            let messageIndex = 0;
            let progressComplete = false;
            
            const progressInterval = setInterval(() => {
                if (progressComplete || !isGameLoading) {
                    clearInterval(progressInterval);
                    return;
                }
                
                progress += Math.random() * 12 + 3;
                if (progress > 90) progress = 90;
                
                if (progressBar) progressBar.style.width = progress + '%';
                
                if (messageIndex < loadingMessages.length - 1 && loadingStatus) {
                    loadingStatus.textContent = loadingMessages[messageIndex];
                    messageIndex++;
                }
            }, 600);
            
            gameLoadingTimeouts.push(progressInterval);

            // Set iframe source
            const gameUrl = 'https://games.crazygames.com/en_US/fancy-pants-adventures-world-4-part-1/index.html';
            iframe.src = gameUrl;
            iframe.allow = 'fullscreen; autoplay; microphone; payment; accelerometer; gyroscope; clipboard-read; clipboard-write';
            iframe.sandbox = 'allow-same-origin allow-scripts allow-popups allow-forms allow-pointer-lock allow-top-navigation allow-presentation';

            // 监听页面消息
            window.addEventListener('message', handleGameMessage);

            // 超时检测 - 分阶段
            const quickCheck = setTimeout(() => {
                if (!isGameLoading) return;
                
                if (checkIframeError(iframe)) {
                    clearInterval(progressInterval);
                    isGameLoading = false;
                    showGameError('游戏被安全策略阻止加载 (X-Frame-Options)');
                    return;
                }
            }, 5000);
            
            gameLoadingTimeouts.push(quickCheck);

            const maxLoadTime = setTimeout(() => {
                if (!isGameLoading) return;
                
                clearTimeout(quickCheck);
                clearInterval(progressInterval);
                progressComplete = true;
                showGameWithFallback();
            }, 15000);
            
            gameLoadingTimeouts.push(maxLoadTime);

            // Handle successful iframe load
            iframe.onload = function() {
                if (!isGameLoading) return;
                
                clearTimeout(maxLoadTime);
                clearTimeout(quickCheck);
                clearInterval(progressInterval);
                progressComplete = true;
                
                // 检查是否真的加载成功
                setTimeout(() => {
                    if (!isGameLoading) return;
                    
                    if (checkIframeError(iframe)) {
                        isGameLoading = false;
                        showGameError('游戏无法在当前页面显示，网站安全策略阻止了iframe加载');
                        return;
                    }

                    // Complete the progress bar
                    if (progressBar) progressBar.style.width = '100%';
                    if (loadingStatus) loadingStatus.textContent = loadingMessages[loadingMessages.length - 1];
                    
                    const loadTime = Date.now() - gameLoadStartTime;
                    console.log(`🎮 Game loaded successfully in ${loadTime}ms`);
                    
                    // Smooth transition to game
                    setTimeout(() => {
                        if (!isGameLoading) return;
                        
                        loadingDiv.style.display = 'none';
                        iframe.style.display = 'block';
                        iframe.style.opacity = '0';
                        iframe.style.transition = 'opacity 0.5s ease';
                        
                        requestAnimationFrame(() => {
                            iframe.style.opacity = '1';
                        });

                        isGameLoading = false; // 成功加载后重置状态
                        showQuickMessage('🎮 游戏加载成功！开始享受游戏吧！', 'success');
                    }, 800);
                }, 2000);
            };

            // Handle loading errors
            iframe.onerror = function() {
                if (!isGameLoading) return;
                
                clearTimeout(maxLoadTime);
                clearTimeout(quickCheck);
                clearInterval(progressInterval);
                progressComplete = true;
                isGameLoading = false;
                showGameError('游戏加载失败，可能是网络问题');
            };

            function showGameWithFallback() {
                if (!isGameLoading) return;
                
                const loadTime = Date.now() - gameLoadStartTime;
                
                if (loadTime < 3000) {
                    if (loadingStatus) loadingStatus.textContent = "检测到连接问题，正在重试...";
                    if (progressBar) progressBar.style.width = '30%';
                    
                    const retryTimeout = setTimeout(() => {
                        if (isGameLoading && iframe) {
                            iframe.src = iframe.src + '?retry=' + Date.now();
                        }
                    }, 1000);
                    
                    gameLoadingTimeouts.push(retryTimeout);
                    return;
                }

                // 最后尝试显示游戏
                if (checkIframeError(iframe)) {
                    isGameLoading = false;
                    showGameError('游戏加载超时，并且检测到iframe限制');
                    return;
                }

                if (progressBar) progressBar.style.width = '100%';
                if (loadingStatus) loadingStatus.textContent = "正在启动游戏...";
                
                const finalTimeout = setTimeout(() => {
                    if (!isGameLoading) return;
                    
                    loadingDiv.style.display = 'none';
                    iframe.style.display = 'block';
                    iframe.style.opacity = '0';
                    iframe.style.transition = 'opacity 0.5s ease';
                    
                    requestAnimationFrame(() => {
                        iframe.style.opacity = '1';
                    });

                    isGameLoading = false; // 重置状态
                    showQuickMessage('🎮 游戏正在启动！如果没有显示，请尝试刷新页面。', 'warning');
                }, 1000);
                
                gameLoadingTimeouts.push(finalTimeout);
            }
        }).catch(error => {
            console.error('❌ 游戏可用性检测失败:', error);
            isGameLoading = false;
            showGameError('无法连接到游戏服务器');
        });
    };

    function showQuickMessage(message, type) {
        const colors = {
            success: { bg: '#d4edda', border: '#c3e6cb', text: '#155724' },
            warning: { bg: '#fff3cd', border: '#ffeaa7', text: '#856404' },
            error: { bg: '#f8d7da', border: '#f5c6cb', text: '#721c24' }
        };

        const color = colors[type] || colors.success;
        
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${color.bg};
            color: ${color.text};
            border: 1px solid ${color.border};
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            font-weight: 500;
            max-width: 300px;
            animation: slideInMessage 0.3s ease-out;
        `;
        
        messageDiv.textContent = message;
        
        // Add animation styles
        if (!document.querySelector('#quick-message-style')) {
            const style = document.createElement('style');
            style.id = 'quick-message-style';
            style.textContent = `
                @keyframes slideInMessage {
                    from { opacity: 0; transform: translateX(100%); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(messageDiv);
        
        // Auto-remove after 4 seconds
        setTimeout(() => {
            messageDiv.style.animation = 'slideInMessage 0.3s ease-out reverse';
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.parentNode.removeChild(messageDiv);
                }
            }, 300);
        }, 4000);
    }

    // 游戏错误显示函数
    function showGameError(errorMessage = '游戏加载失败') {
        const gameContainer = document.getElementById('gameContainer');
        const loadingElement = document.querySelector('.game-loading');
        
        if (!gameContainer) return;
        
        // 隐藏加载动画
        gameContainer.classList.remove('loading');
        if (loadingElement) loadingElement.style.display = 'none';
        
        // 创建错误显示界面
        const errorDiv = document.createElement('div');
        errorDiv.className = 'game-error';
        errorDiv.innerHTML = `
            <div class="error-content">
                <div class="error-icon">⚠️</div>
                <h3>无法加载游戏</h3>
                <p>${errorMessage}</p>
                <div class="error-details">
                    <p><strong>常见原因：</strong></p>
                    <ul>
                        <li>网站安全策略限制 (X-Frame-Options)</li>
                        <li>网络连接问题或服务器维护</li>
                        <li>浏览器跟踪保护设置过于严格</li>
                        <li>广告拦截器阻止游戏加载</li>
                    </ul>
                </div>
                <div class="error-actions">
                    <button onclick="retryGame()" class="retry-btn">🔄 重试加载</button>
                    <button onclick="openGameInNewTab()" class="external-btn">🔗 在新标签页打开</button>
                    <button onclick="showTroubleshooting()" class="help-btn">❓ 故障排除</button>
                </div>
            </div>
        `;
        
        // 添加错误样式
        if (!document.querySelector('#game-error-style')) {
            const style = document.createElement('style');
            style.id = 'game-error-style';
            style.textContent = `
                .game-error {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 12px;
                    padding: 30px;
                    text-align: center;
                    color: white;
                    min-height: 400px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .error-content { max-width: 500px; }
                .error-icon { font-size: 3rem; margin-bottom: 15px; }
                .error-details {
                    background: rgba(255,255,255,0.1);
                    border-radius: 8px;
                    padding: 15px;
                    margin: 20px 0;
                    text-align: left;
                }
                .error-details ul { margin: 10px 0; padding-left: 20px; }
                .error-actions {
                    display: flex;
                    gap: 10px;
                    justify-content: center;
                    flex-wrap: wrap;
                    margin-top: 20px;
                }
                .retry-btn, .external-btn, .help-btn {
                    background: rgba(255,255,255,0.2);
                    border: 1px solid rgba(255,255,255,0.3);
                    color: white;
                    padding: 10px 20px;
                    border-radius: 25px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                .retry-btn:hover, .external-btn:hover, .help-btn:hover {
                    background: rgba(255,255,255,0.3);
                    transform: translateY(-2px);
                }
            `;
            document.head.appendChild(style);
        }
        
        // 清除现有内容并显示错误
        gameContainer.innerHTML = '';
        gameContainer.appendChild(errorDiv);
        
        // 显示错误消息
        showQuickMessage(errorMessage, 'error');
    }

    // 重试游戏函数 - 不再刷新页面，而是重置状态后重新加载
    window.retryGame = function() {
        console.log('🔄 重试加载游戏...');
        isGameLoading = false; // 重置加载状态
        resetGameContainer(); // 重置游戏容器
        
        // 延迟一下再重新加载，确保状态完全重置
        setTimeout(() => {
            loadGameFast();
        }, 500);
    };

    // 在新标签页打开游戏
    window.openGameInNewTab = function() {
        window.open('https://games.crazygames.com/en_US/fancy-pants-adventures-world-4-part-1/index.html', '_blank');
        showQuickMessage('🔗 游戏已在新标签页打开', 'success');
    };

    // 显示故障排除信息
    window.showTroubleshooting = function() {
        const troubleshootingDiv = document.createElement('div');
        troubleshootingDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            color: #333;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            z-index: 10001;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
        `;
        
        troubleshootingDiv.innerHTML = `
            <h3>🛠️ 游戏加载问题排除</h3>
            <div style="text-align: left; line-height: 1.6;">
                <h4>尝试以下解决方案：</h4>
                <ol>
                    <li><strong>禁用广告拦截器</strong> - 暂时关闭AdBlock等扩展</li>
                    <li><strong>调整浏览器设置</strong> - 允许弹出窗口和跟踪</li>
                    <li><strong>清除缓存</strong> - 按Ctrl+F5强制刷新页面</li>
                    <li><strong>尝试无痕模式</strong> - 开启隐私模式重新访问</li>
                    <li><strong>更换浏览器</strong> - 尝试Chrome、Firefox或Edge</li>
                    <li><strong>检查网络</strong> - 确保网络连接稳定</li>
                </ol>
                <p><strong>技术说明：</strong>某些网站设置了安全策略，阻止游戏在iframe中加载。这是网站的保护机制，不是我们网站的问题。</p>
            </div>
            <button onclick="this.parentElement.remove()" style="
                background: #007bff;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 15px;
            ">关闭</button>
        `;
        
        document.body.appendChild(troubleshootingDiv);
        
        // 点击背景关闭
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 10000;
        `;
        overlay.onclick = () => {
            document.body.removeChild(overlay);
            document.body.removeChild(troubleshootingDiv);
        };
        document.body.appendChild(overlay);
    };

    // 启动页面时显示时间 - 防止重复执行
    if (!window.fancyPantsLoaded) {
        console.log('🎮 Fancy Pants Adventure page loaded in: ' + (performance.now()).toFixed(0) + 'ms');
        window.fancyPantsLoaded = true;
    }

    // 诊断工具
    window.diagnoseFancyPants = function() {
        console.log('🔍 === Fancy Pants Adventure 诊断报告 ===');
        console.log('📅 诊断时间:', new Date().toLocaleString());
        console.log('🌐 当前URL:', window.location.href);
        console.log('📱 用户代理:', navigator.userAgent);
        console.log('🔧 浏览器支持:');
        console.log('  - iframe:', 'HTMLIFrameElement' in window);
        console.log('  - postMessage:', 'postMessage' in window);
        console.log('  - localStorage:', 'localStorage' in window);
        console.log('  - sessionStorage:', 'sessionStorage' in window);
        
        // 检查DOM元素
        const elements = {
            gameContainer: document.getElementById('gameContainer'),
            gameFrame: document.getElementById('game-iframe'),
            placeholder: document.getElementById('game-placeholder'),
            loading: document.getElementById('game-loading')
        };
        
        console.log('📋 DOM元素状态:');
        Object.entries(elements).forEach(([name, element]) => {
            console.log(`  - ${name}:`, element ? '✅ 存在' : '❌ 缺失');
        });
        
        // 检查网络连接
        fetch('https://games.crazygames.com/favicon.ico')
            .then(response => {
                console.log('🌐 CrazyGames连接测试:', response.ok ? '✅ 成功' : '❌ 失败', 'Status:', response.status);
            })
            .catch(error => {
                console.log('🌐 CrazyGames连接测试: ❌ 失败', error.message);
            });
        
        // 检查跟踪保护
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            console.log('🔒 跟踪保护: ✅ 允许localStorage');
        } catch (e) {
            console.log('🔒 跟踪保护: ❌ 阻止localStorage');
        }
        
        console.log('🔍 === 诊断完成 ===');
        console.log('💡 如需帮助，请将以上信息提供给技术支持');
    };

    // 监听未捕获的错误
    window.addEventListener('error', function(event) {
        console.error('🚨 页面错误:', {
            message: event.message,
            filename: event.filename,
            line: event.lineno,
            column: event.colno,
            error: event.error
        });
        
        if (event.message.includes('X-Frame-Options') || event.message.includes('frame')) {
            showQuickMessage('⚠️ 检测到iframe阻止错误', 'error');
        }
    });

    // 监听iframe相关的控制台错误
    const originalConsoleError = console.error;
    console.error = function(...args) {
        const message = args.join(' ');
        if (message.includes('X-Frame-Options') || message.includes('Refused to display')) {
            showQuickMessage('🚫 游戏被安全策略阻止，建议在新标签页打开', 'error');
        }
        originalConsoleError.apply(console, args);
    };

    // 页面卸载时清理资源
    window.addEventListener('beforeunload', function() {
        isGameLoading = false;
        clearGameLoadingTimeouts();
    });

    // 页面隐藏时暂停加载
    document.addEventListener('visibilitychange', function() {
        if (document.hidden && isGameLoading) {
            console.log('🎮 页面隐藏，暂停游戏加载');
            // 可以选择暂停或继续，这里选择继续
        }
    });

    // Auto-update copyright year
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

    // Game tips functionality
    const gameTips = [
        "💡 Build up speed by running to make longer jumps!",
        "🎯 Look for squiggles hidden throughout the levels!",
        "🚪 Use walls to change direction and gain momentum!",
        "🏃 Master the physics-based movement for smooth gameplay!",
        "🔍 Explore every corner - there might be secret passages!",
        "⭐ Collect all the squiggles to unlock bonus content!",
        "🎮 Use the momentum system to reach higher platforms!"
    ];

    function showGameTip() {
        // Only show tip if game container is visible
        const gameContainer = document.querySelector('.game-container');
        if (!gameContainer || !isElementInViewport(gameContainer)) {
            return;
        }

        // Don't show if there's already a tip
        if (document.querySelector('.game-tip')) {
            return;
        }

        const randomTip = gameTips[Math.floor(Math.random() * gameTips.length)];
        
        const tipElement = document.createElement('div');
        tipElement.className = 'game-tip';
        tipElement.innerHTML = randomTip;
        tipElement.style.cssText = `
            position: absolute;
            top: 10px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #ff6600, #ff8800);
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            font-size: 0.9rem;
            z-index: 10;
            animation: fadeInTip 0.5s ease-out;
            box-shadow: 0 4px 15px rgba(255, 102, 0, 0.3);
        `;
        
        // Add CSS animation
        if (!document.querySelector('#tip-animation-style')) {
            const style = document.createElement('style');
            style.id = 'tip-animation-style';
            style.textContent = `
                @keyframes fadeInTip {
                    from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                    to { opacity: 1; transform: translateX(-50%) translateY(0); }
                }
                @keyframes fadeOutTip {
                    from { opacity: 1; transform: translateX(-50%) translateY(0); }
                    to { opacity: 0; transform: translateX(-50%) translateY(-20px); }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Make game container relative if it's not
        gameContainer.style.position = 'relative';
        gameContainer.appendChild(tipElement);
        
        // Auto-hide tip after 5 seconds
        setTimeout(() => {
            if (tipElement.parentNode) {
                tipElement.style.animation = 'fadeOutTip 0.5s ease-out';
                setTimeout(() => {
                    if (tipElement.parentNode) {
                        tipElement.parentNode.removeChild(tipElement);
                    }
                }, 500);
            }
        }, 5000);
    }

    // Utility function to check if element is in viewport
    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    // Show game tips periodically when scrolled to game section
    let tipInterval;
    
    function startTipTimer() {
        if (tipInterval) clearInterval(tipInterval);
        tipInterval = setInterval(() => {
            const gameContainer = document.querySelector('.game-container');
            if (gameContainer && isElementInViewport(gameContainer)) {
                showGameTip();
            }
        }, 15000); // Show tip every 15 seconds
    }

    // Start tip timer after page load
    setTimeout(startTipTimer, 3000);

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe elements for animations
    const animateElements = document.querySelectorAll('.feature-card, .benefit-card, .control-item, .faq-item');
    animateElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(el);
    });

    // Performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', function() {
            setTimeout(() => {
                const perfData = performance.timing;
                const loadTime = perfData.loadEventEnd - perfData.navigationStart;
                
                console.log('🎮 Fancy Pants Adventure page loaded in:', loadTime + 'ms');
                
                if (loadTime > 3000) {
                    console.warn('⚠️ Page load time is slow. Consider optimizing resources.');
                }
            }, 0);
        });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Press 'G' to scroll to game
        if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.altKey) {
            const gameSection = document.querySelector('.game-container');
            if (gameSection) {
                gameSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        
        // Press 'H' to scroll to top
        if (e.key.toLowerCase() === 'h' && !e.ctrlKey && !e.altKey) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    // Add keyboard shortcut hints
    const keyboardHints = document.createElement('div');
    keyboardHints.innerHTML = `
        <div style="
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: rgba(51, 51, 51, 0.9);
            color: white;
            padding: 10px 15px;
            border-radius: 8px;
            font-size: 0.8rem;
            z-index: 1000;
            display: none;
        " id="keyboard-hints">
            <div><strong>Keyboard Shortcuts:</strong></div>
            <div>Press <strong>G</strong> - Go to Game</div>
            <div>Press <strong>H</strong> - Go to Home</div>
        </div>
    `;
    document.body.appendChild(keyboardHints);

    // Show keyboard hints on first scroll
    let hintsShown = false;
    window.addEventListener('scroll', function() {
        if (!hintsShown && window.scrollY > 100) {
            const hints = document.getElementById('keyboard-hints');
            if (hints) {
                hints.style.display = 'block';
                setTimeout(() => {
                    hints.style.display = 'none';
                }, 4000);
                hintsShown = true;
            }
        }
    }, { once: false });
});

// Global functions for button clicks
function scrollToGame() {
    const gameContainer = document.querySelector('.game-container');
    if (gameContainer) {
        const navbarHeight = document.querySelector('.navbar').offsetHeight;
        const targetPosition = gameContainer.offsetTop - navbarHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
        
        // Auto-highlight the play button after scroll
        setTimeout(() => {
            const playBtn = document.querySelector('.load-game-btn');
            if (playBtn && playBtn.offsetParent !== null) {
                playBtn.style.animation = 'pulse 0.5s ease-in-out 3';
                playBtn.focus();
            }
        }, 1000);
    }
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const navbarHeight = document.querySelector('.navbar').offsetHeight;
        const targetPosition = section.offsetTop - navbarHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}
