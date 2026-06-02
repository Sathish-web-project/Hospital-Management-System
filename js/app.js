document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  /* ==========================================================================
     NAVIGATION & LAYOUT LOGIC
     ========================================================================== */
  const header = document.getElementById('main-header');
  const navLinks = document.getElementById('nav-links');
  const navToggle = document.getElementById('nav-toggle');
  const navToggleIcon = navToggle.querySelector('i');

  // Shrinking Header Fallback (for Firefox and older browsers)
  if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
    const scrollDistance = 100;
    window.addEventListener('scroll', () => {
      if (window.scrollY > scrollDistance) {
        header.classList.add('is-shrunk');
      } else {
        header.classList.remove('is-shrunk');
      }
    });
  }

  // Mobile Menu Toggle
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    if (navLinks.classList.contains('open')) {
      navToggle.innerHTML = '<i data-lucide="x"></i>';
    } else {
      navToggle.innerHTML = '<i data-lucide="menu"></i>';
    }
    lucide.createIcons();
  });

  // Close Mobile Menu on Link Click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.innerHTML = '<i data-lucide="menu"></i>';
      lucide.createIcons();
    });
  });

  // Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });
  revealElements.forEach(el => revealObserver.observe(el));

  // Active Link Observer
  const sections = document.querySelectorAll('section, header');
  const navItems = document.querySelectorAll('.nav-links a:not(.btn)');
  const activeLinkObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(item => {
          if (item.getAttribute('href') === `#${id}`) {
            item.classList.add('active');
          } else {
            item.classList.remove('active');
          }
        });
      }
    });
  }, {
    threshold: 0.4,
    rootMargin: '-100px 0px -50% 0px'
  });
  sections.forEach(sec => {
    if (sec.id) activeLinkObserver.observe(sec);
  });

  /* ==========================================================================
     TESTIMONIALS SLIDER
     ========================================================================== */
  const slider = document.getElementById('testimonial-slider');
  const dots = document.querySelectorAll('.slider-dot');
  
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      slider.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
    });
  });

  /* ==========================================================================
     SIMULATOR CORE STATE & ENGINE
     ========================================================================== */
  const state = {
    waitingList: [
      { id: 'GEN-102', name: 'Karthik Subramanian', dept: 'GEN', priority: 'Normal', status: 'Serving' },
      { id: 'CAR-204', name: 'Priya Ramakrishnan', dept: 'CAR', priority: 'Normal', status: 'Serving' },
      { id: 'ORT-301', name: 'Sanjay Rajan', dept: 'ORT', priority: 'Normal', status: 'Waiting' },
      { id: 'PED-401', name: 'Deepika Balaji', dept: 'PED', priority: 'Normal', status: 'Waiting' },
      { id: 'GEN-103', name: 'Ravi Chandran', dept: 'GEN', priority: 'Normal', status: 'Waiting' },
      { id: 'ORT-302', name: 'Janani Murali', dept: 'ORT', priority: 'Normal', status: 'Waiting' },
      { id: 'GEN-104', name: 'Ananya Srinivasan', dept: 'GEN', priority: 'Emergency', status: 'Waiting' }
    ],
    doctors: [
      { id: 'doc-1', name: 'Dr. Shalini Selvam', dept: 'GEN', status: 'consulting' },
      { id: 'doc-2', name: 'Dr. Ramakrishnan Venkat', dept: 'CAR', status: 'consulting' },
      { id: 'doc-3', name: 'Dr. Laxmi Narayan', dept: 'PED', status: 'available' },
      { id: 'doc-4', name: 'Dr. Arun Prasath', dept: 'ORT', status: 'available' },
      { id: 'doc-5', name: 'Dr. Saravanan Muthu', dept: 'GEN', status: 'break' }
    ],
    servedCount: 18,
    chartData: [8, 12, 15, 20, 24, 21, 28, 25],
    autoSimInterval: null,
    autoBookInterval: null
  };

  const deptsInfo = {
    GEN: { name: 'General Medicine', tokenPrefix: 'GEN', count: 100 },
    CAR: { name: 'Cardiology', tokenPrefix: 'CAR', count: 200 },
    ORT: { name: 'Orthopedics', tokenPrefix: 'ORT', count: 300 },
    PED: { name: 'Pediatrics', tokenPrefix: 'PED', count: 400 }
  };

  const namePool = [
    'Hariharan Krishnan', 'Vijay Joseph', 'Meenakshi Sundaram', 'Dinesh Karthik', 
    'Aswin Kumar', 'Charulatha Ganesan', 'Jayaraman Iyer', 'Harish Raghavan',
    'Oviya Soundar', 'Muthuvel Karuppiah', 'Swathi Rajendran', 'Arvind Swamy'
  ];

  // Helper: Get random items
  const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Alert Notification Popup Trigger
  const showAlert = (message, type = 'success') => {
    const alertPopup = document.getElementById('alert-popup');
    const alertMessage = document.getElementById('alert-message');
    alertMessage.textContent = message;
    
    // Set type styling
    alertPopup.className = `alert-popup ${type} show`;
    
    setTimeout(() => {
      alertPopup.classList.remove('show');
    }, 4000);
  };

  // Render Waiting List DOM
  const renderQueueList = () => {
    const container = document.getElementById('queue-list-container');
    container.innerHTML = '';

    if (state.waitingList.length === 0) {
      container.innerHTML = `
        <div style="padding: 2rem; text-align: center; color: var(--text-light);">
          <i data-lucide="inbox" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
          <p>No active patients in queue.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    // Sort to show Emergency first, then Serving, then normal Waiting
    const sortedList = [...state.waitingList].sort((a, b) => {
      if (a.priority === 'Emergency' && b.priority !== 'Emergency' && a.status === 'Waiting') return -1;
      if (b.priority === 'Emergency' && a.priority !== 'Emergency' && b.status === 'Waiting') return 1;
      if (a.status === 'Serving' && b.status !== 'Serving') return -1;
      if (b.status === 'Serving' && a.status !== 'Serving') return 1;
      return 0;
    });

    sortedList.forEach(patient => {
      const row = document.createElement('div');
      row.className = `queue-row ${patient.status === 'Serving' ? 'current-serving' : ''} ${patient.priority === 'Emergency' ? 'emergency' : ''}`;
      
      const deptName = deptsInfo[patient.dept]?.name || patient.dept;
      const statusLabel = patient.status === 'Serving' ? 'In consultation' : 'Waiting...';
      const statusClass = patient.status === 'Serving' ? 'status-serving' : 'status-waiting';

      row.innerHTML = `
        <div class="queue-patient">
          <span class="token-tag">${patient.id}</span>
          <div class="patient-name-container">
            <span class="patient-name">${patient.name}</span>
            <span class="patient-dept">${deptName} • ${patient.priority} Priority</span>
          </div>
        </div>
        <span class="queue-status-badge ${statusClass}">${statusLabel}</span>
      `;
      container.appendChild(row);
    });
  };

  // Cycle Doctor Status
  const toggleDocStatus = (docId) => {
    const doc = state.doctors.find(d => d.id === docId);
    if (!doc) return;

    if (doc.status === 'available') doc.status = 'consulting';
    else if (doc.status === 'consulting') doc.status = 'break';
    else doc.status = 'available';

    renderDoctorsList();
    calculateWaitTimes();
  };

  // Render Doctors List DOM
  const renderDoctorsList = () => {
    const container = document.getElementById('doctors-list-container');
    container.innerHTML = '';

    state.doctors.forEach(doc => {
      const card = document.createElement('div');
      card.className = 'doc-status-card';
      
      const deptName = deptsInfo[doc.dept]?.name || doc.dept;
      
      let statusClass = 'available';
      let statusLabel = 'Available';
      if (doc.status === 'consulting') {
        statusClass = 'consulting';
        statusLabel = 'Serving';
      } else if (doc.status === 'break') {
        statusClass = 'break';
        statusLabel = 'On Break';
      }

      card.innerHTML = `
        <div class="doc-meta">
          <div class="doc-avatar">${doc.name.split(' ')[1][0]}</div>
          <div class="doc-details">
            <h4>${doc.name}</h4>
            <span>${deptName}</span>
          </div>
        </div>
        <button class="status-indicator ${statusClass}" onclick="window.toggleDoctor('${doc.id}')" aria-label="Toggle status for ${doc.name}">
          <span class="status-dot"></span>
          <span>${statusLabel}</span>
        </button>
      `;
      container.appendChild(card);
    });
  };

  // Attach doctor status toggle globally so inline onclick works
  window.toggleDoctor = toggleDocStatus;

  // Calculate & update dashboard statistics
  const calculateWaitTimes = () => {
    const waitingPatients = state.waitingList.filter(p => p.status === 'Waiting');
    
    // Count active doctors (not on break)
    const activeDoctorsCount = state.doctors.filter(d => d.status !== 'break').length;
    
    // Calculation: 8 mins average per patient, divided by doctors active
    let avgWaitTime = 0;
    if (activeDoctorsCount > 0) {
      const totalEstimatedMinutes = waitingPatients.reduce((sum, p) => {
        return sum + (p.priority === 'Emergency' ? 3 : 8);
      }, 0);
      avgWaitTime = Math.ceil(totalEstimatedMinutes / activeDoctorsCount);
    } else {
      avgWaitTime = waitingPatients.length * 15; // default wait if all docs are on break
    }

    // Update state numbers
    document.getElementById('dash-wait-count').textContent = waitingPatients.length;
    document.getElementById('dash-wait-time').textContent = `${avgWaitTime} Mins`;
    document.getElementById('dash-served-count').textContent = state.servedCount;

    // Update departments wait lists counts
    ['GEN', 'CAR', 'ORT', 'PED'].forEach(dept => {
      const count = state.waitingList.filter(p => p.dept === dept && p.status === 'Waiting').length;
      const label = document.getElementById(`dept-${dept}-wait`);
      if (label) label.textContent = count;
    });
  };

  /* ==========================================================================
     REAL-TIME SVG CHARTS DRAWING
     ========================================================================== */
  const renderSVGChart = () => {
    const svg = document.getElementById('svg-line-chart');
    const linePath = document.getElementById('chart-line-path');
    const areaPath = document.getElementById('chart-area-path');
    const nodeGroup = document.getElementById('chart-node-group');
    
    const data = state.chartData;
    const width = 400;
    const height = 180;
    const paddingLeft = 30;
    const paddingRight = 20;
    const paddingTop = 20;
    const paddingBottom = 20;
    
    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;
    
    const maxVal = Math.max(...data, 10); // scale chart with max data point
    const points = [];
    
    nodeGroup.innerHTML = '';
    
    // Construct coordinate points
    for (let i = 0; i < data.length; i++) {
      const x = paddingLeft + (i * (chartWidth / (data.length - 1)));
      const y = height - paddingBottom - ((data[i] / maxVal) * chartHeight);
      points.push({ x, y, value: data[i] });
    }
    
    // Draw SVG Line Path
    let lineD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Smooth curve calculation using bezier control points
      const cpX1 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
      const cpY1 = points[i-1].y;
      const cpX2 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
      const cpY2 = points[i].y;
      
      lineD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
    }
    linePath.setAttribute('d', lineD);
    
    // Draw SVG Area Path
    let areaD = lineD;
    areaD += ` L ${points[points.length - 1].x} ${height - paddingBottom}`;
    areaD += ` L ${points[0].x} ${height - paddingBottom} Z`;
    areaPath.setAttribute('d', areaD);
    
    // Add glowing coordinate nodes and tooltips
    points.forEach((p, idx) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', p.x);
      circle.setAttribute('cy', p.y);
      circle.setAttribute('r', 5);
      circle.setAttribute('class', 'line-node');
      
      // Interactive tooltip title
      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `Hour ${idx + 8}:00 - ${p.value} Tokens`;
      circle.appendChild(title);
      
      nodeGroup.appendChild(circle);
    });
  };

  // Initial render of components
  renderQueueList();
  renderDoctorsList();
  calculateWaitTimes();
  renderSVGChart();

  /* ==========================================================================
     SIMULATOR INTERACTIONS
     ========================================================================== */
  const bookingForm = document.getElementById('sim-booking-form');
  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const nameInput = document.getElementById('patient-name');
    const deptSelect = document.getElementById('dept-select');
    const prioritySelect = document.getElementById('priority-select');
    
    const name = nameInput.value.trim();
    const dept = deptSelect.value;
    const priority = prioritySelect.value;
    
    if (!name) return;

    // Generate token prefix and number
    deptsInfo[dept].count += 1;
    const tokenId = `${deptsInfo[dept].tokenPrefix}-${deptsInfo[dept].count}`;

    // Add to state
    state.waitingList.push({
      id: tokenId,
      name,
      dept,
      priority,
      status: 'Waiting'
    });

    // Increment current hour chart load
    state.chartData[state.chartData.length - 1] += 1;

    // Refresh layout
    nameInput.value = '';
    renderQueueList();
    calculateWaitTimes();
    renderSVGChart();
    
    showAlert(`Token ${tokenId} generated for ${name}! Added to queue.`);
  });

  // Call Next Patient manually
  const callNextPatient = () => {
    // Find serving patients, remove first one as served
    const servingIdx = state.waitingList.findIndex(p => p.status === 'Serving');
    if (servingIdx !== -1) {
      state.waitingList.splice(servingIdx, 1);
      state.servedCount += 1;
    }

    // Find next waiting patient (Emergency priority first)
    let nextIdx = state.waitingList.findIndex(p => p.priority === 'Emergency' && p.status === 'Waiting');
    if (nextIdx === -1) {
      nextIdx = state.waitingList.findIndex(p => p.status === 'Waiting');
    }

    if (nextIdx !== -1) {
      state.waitingList[nextIdx].status = 'Serving';
      
      // Auto toggle a doctor to Consulting if available
      const freeDoc = state.doctors.find(d => d.status === 'available' && d.dept === state.waitingList[nextIdx].dept);
      if (freeDoc) {
        freeDoc.status = 'consulting';
        renderDoctorsList();
      }
      
      showAlert(`Now Serving: ${state.waitingList[nextIdx].name} (${state.waitingList[nextIdx].id})`);
    } else {
      showAlert('All waiting patients have been consulted.', 'success');
    }

    renderQueueList();
    calculateWaitTimes();
  };

  document.getElementById('btn-next-patient').addEventListener('click', callNextPatient);

  // Auto progression flow controls
  const autoSimBtn = document.getElementById('btn-auto-simulate');
  
  const startAutoSimulation = () => {
    // Progress patient calls every 12 seconds
    state.autoSimInterval = setInterval(() => {
      callNextPatient();
    }, 12000);

    // Book a random new patient every 16 seconds
    state.autoBookInterval = setInterval(() => {
      const name = getRandom(namePool);
      const dept = getRandom(['GEN', 'CAR', 'ORT', 'PED']);
      const priority = Math.random() > 0.85 ? 'Emergency' : 'Normal';
      
      deptsInfo[dept].count += 1;
      const tokenId = `${deptsInfo[dept].tokenPrefix}-${deptsInfo[dept].count}`;

      state.waitingList.push({
        id: tokenId,
        name,
        dept,
        priority,
        status: 'Waiting'
      });

      // Update current hour chart load
      state.chartData[state.chartData.length - 1] += 1;

      renderQueueList();
      calculateWaitTimes();
      renderSVGChart();
      
      showAlert(`New appointment booked automatically: ${name} (${tokenId})`);
    }, 16000);

    autoSimBtn.innerHTML = '<i data-lucide="pause"></i> Pause Auto-Flow';
    autoSimBtn.style.color = 'var(--danger)';
    autoSimBtn.style.borderColor = 'var(--danger)';
    lucide.createIcons();
    showAlert('Auto-Flow simulation started!');
  };

  const stopAutoSimulation = () => {
    clearInterval(state.autoSimInterval);
    clearInterval(state.autoBookInterval);
    state.autoSimInterval = null;
    state.autoBookInterval = null;
    autoSimBtn.innerHTML = '<i data-lucide="play"></i> Toggle Auto-Flow';
    autoSimBtn.style.color = 'var(--success)';
    autoSimBtn.style.borderColor = 'var(--success)';
    lucide.createIcons();
    showAlert('Auto-Flow simulation paused.');
  };

  autoSimBtn.addEventListener('click', () => {
    if (state.autoSimInterval) {
      stopAutoSimulation();
    } else {
      startAutoSimulation();
    }
  });

  /* ==========================================================================
     CONTACT FORM HANDLING
     ========================================================================== */
  const contactForm = document.getElementById('landing-contact-form');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;

    if (name && email && message) {
      showAlert('Message sent! Our support team will respond shortly.', 'success');
      contactForm.reset();
    }
  });

  /* ==========================================================================
     FLOATING LIVE CHAT WIDGET
     ========================================================================== */
  const chatToggle = document.getElementById('chat-toggle');
  const chatWindow = document.getElementById('chat-window');
  const chatClose = document.getElementById('chat-close');
  const chatSend = document.getElementById('chat-send');
  const chatInput = document.getElementById('chat-input');
  const chatMessagesBox = document.getElementById('chat-messages-box');

  const botResponses = [
    { keys: ['appointment', 'book', 'schedule'], ans: 'You can book a test appointment directly in the Live Demo Sandbox! Fill in the name, department, and hit Book & Tokenize.' },
    { keys: ['wait', 'time', 'delay', 'queue'], ans: 'Average waiting times are reduced by 70% with MedQueue because patients receive estimated call times via SMS, so they do not have to wait in line.' },
    { keys: ['doctor', 'physician', 'availability'], ans: 'Check the Doctor Status panel in the Live Demo. You can click on the doctor status buttons (Serving, Available, On Break) to toggle availability!' },
    { keys: ['token', 'ticket', 'code'], ans: 'MedQueue uses intelligent ticket generation. When a patient registers, a custom alphanumeric code is issued corresponding to their department.' },
    { keys: ['tech', 'stack', 'framework', 'database'], ans: 'MedQueue frontend runs HTML5/CSS3/React. Backend supports Node.js, Python, or Flask APIs, and integrates with secure MySQL databases.' }
  ];

  const toggleChat = () => {
    chatWindow.classList.toggle('open');
  };

  chatToggle.addEventListener('click', toggleChat);
  chatClose.addEventListener('click', toggleChat);

  const handleUserMessage = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    // Append user message
    const userMsgEl = document.createElement('div');
    userMsgEl.className = 'chat-msg user';
    userMsgEl.textContent = text;
    chatMessagesBox.appendChild(userMsgEl);
    chatInput.value = '';
    
    // Scroll to bottom
    chatMessagesBox.scrollTop = chatMessagesBox.scrollHeight;

    // Trigger simulated bot reply
    setTimeout(() => {
      const lowerText = text.toLowerCase();
      let reply = "I'm not sure about that. Try asking about 'booking an appointment', 'waiting times', or 'doctor availability'.";
      
      for (const res of botResponses) {
        if (res.keys.some(key => lowerText.includes(key))) {
          reply = res.ans;
          break;
        }
      }

      const botMsgEl = document.createElement('div');
      botMsgEl.className = 'chat-msg bot';
      botMsgEl.textContent = reply;
      chatMessagesBox.appendChild(botMsgEl);
      
      chatMessagesBox.scrollTop = chatMessagesBox.scrollHeight;
    }, 1000);
  };

  chatSend.addEventListener('click', handleUserMessage);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleUserMessage();
    }
  });
});
