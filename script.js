document.addEventListener("DOMContentLoaded", () => {
    // --- 1. Loading Screen Logic ---
    const loadingScreen = document.getElementById('loading-screen');
    const mainContent = document.getElementById('main-content');
    
    // Smoothly remove loading screen after a synthetic delay
    setTimeout(() => {
        loadingScreen.classList.add('fade-out');
        mainContent.classList.remove('hidden');
        
        // Ensure scroll to top on load for consistent experience
        window.scrollTo(0,0);
        
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            // Trigger first scroll reveal manually if in view
            handleScrollReveal();
        }, 1500); // Wait for fade out transition
    }, 2500); // 2.5s loading simulation

    // --- 2. Intersection Observer for Scroll Reveals ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    function handleScrollReveal() {
        if ('IntersectionObserver' in window) {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                root: null,
                threshold: 0.1, // Trigger earlier on mobile
                rootMargin: "0px 0px -50px 0px"
            });
        
            revealElements.forEach(el => revealObserver.observe(el));
        } else {
            // Fallback for older browsers
            revealElements.forEach(el => el.classList.add('active'));
        }
    }

    // --- 3. Enhanced Canvas Background Animation (Circuit/AI Network) ---
    const canvas = document.getElementById('ops-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];
    
    // Set up responsive canvas scoped to section
    function resizeCanvas() {
        const parent = canvas.parentElement;
        width = canvas.width = parent.clientWidth || window.innerWidth;
        height = canvas.height = parent.clientHeight || window.innerHeight;
        initParticles();
    }
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            // Variable size for depth effect
            this.size = Math.random() * 1.5 + 0.5;
            // Slower, more deliberate movement
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.speedY = (Math.random() - 0.5) * 0.3;
            this.alpha = Math.random() * 0.5 + 0.1;
            // Orbiting mechanism for more organic "neural" feel
            this.angle = Math.random() * 360;
            this.orbitRadius = Math.random() * 20 + 10;
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Re-spawn gracefully on the opposite side
            if (this.x < 0) this.x = width;
            if (this.x > width) this.x = 0;
            if (this.y < 0) this.y = height;
            if (this.y > height) this.y = 0;
            
            // Subtly pulse alpha based on position
            this.alpha = 0.3 + Math.sin(this.x * 0.01 + this.y * 0.01) * 0.2;
        }
        
        draw() {
            ctx.fillStyle = `rgba(255, 42, 42, ${this.alpha})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Soft glow around points
            ctx.shadowBlur = 5;
            ctx.shadowColor = "rgba(255, 42, 42, 0.5)";
        }
    }
    
    function initParticles() {
        particles = [];
        // Keep density lightweight for performance, focus on connections
        const nodeCount = width < 768 ? 30 : 60; // slightly less nodes for section only
        
        for (let i = 0; i < nodeCount; i++) {
            particles.push(new Particle());
        }
    }
    
    function drawConnections() {
        const connectionDistance = width < 768 ? 100 : 150;
        ctx.shadowBlur = 0; // Reset shadow for lines to keep performance high
        
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distanceSq = dx * dx + dy * dy;
                
                if (distanceSq < connectionDistance * connectionDistance) {
                    const distance = Math.sqrt(distanceSq);
                    // Fade out connection as it gets further
                    const opacity = 0.2 * (1 - distance / connectionDistance);
                    
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 42, 42, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    
                    // Draw angled lines to simulate "circuits" or "data pathways" instead of just straight lines
                    // Introduce a mid-point bend
                    const bendAmount = 10;
                    ctx.lineTo(particles[i].x - (dx * 0.5), particles[i].y - (dy * 0.5) + bendAmount);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    
                    ctx.stroke();
                }
            }
        }
    }
    
    function animate() {
        // Clear canvas but leave a very very faint trail
        ctx.fillStyle = 'rgba(3, 3, 3, 0.15)';
        ctx.fillRect(0, 0, width, height);
        
        drawConnections();
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    // Start animation loop
    animate();
});
