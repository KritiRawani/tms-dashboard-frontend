/**
 * CYNOSURE ESS Dashboard – script.js
 * jQuery + Vanilla JS – All dashboard interactions
 */

$(function () {

  /* ═══════════════════════════════════════════════════
     UTILITIES
  ═══════════════════════════════════════════════════ */
  function showToast(msg, type = 'default') {
    const colors = {
      success: '#10b981',
      danger:  '#ef4444',
      default: '#1e2340'
    };
    const $toast = $('#appToast');
    $toast.css('background', colors[type] || colors.default);
    $('#toastMessage').text(msg);
    const bsToast = new bootstrap.Toast($toast[0], { delay: 2800 });
    bsToast.show();
  }

  /* ═══════════════════════════════════════════════════
     SIDEBAR TOGGLE
  ═══════════════════════════════════════════════════ */
  const $sidebar = $('#sidebar');
  const $overlay = $('#sidebarOverlay');
  const isMobile = () => window.innerWidth < 992;

  // Hamburger – mobile: open/close; desktop: expand/collapse
  $('#sidebarToggle').on('click', function () {
    if (isMobile()) {
      $sidebar.toggleClass('mobile-open');
      $overlay.toggleClass('active');
    } else {
      $sidebar.toggleClass('expanded');
    }
  });

  // Close on overlay click
  $overlay.on('click', function () {
    $sidebar.removeClass('mobile-open');
    $overlay.removeClass('active');
  });

  // Sidebar nav items – active state
  $('.nav-item').on('click', function () {
    $('.nav-item').removeClass('active');
    $(this).addClass('active');
    if (isMobile()) {
      $sidebar.removeClass('mobile-open');
      $overlay.removeClass('active');
    }
  });

  // Auto-close sidebar on resize back to desktop
  $(window).on('resize', function () {
    if (!isMobile()) {
      $sidebar.removeClass('mobile-open');
      $overlay.removeClass('active');
    }
  });

  /* ═══════════════════════════════════════════════════
     AVATAR DROPDOWN
  ═══════════════════════════════════════════════════ */
  $('#topbarAvatar').on('click', function (e) {
    e.stopPropagation();
    $('#avatarDropdown').toggleClass('show');
  });

  $(document).on('click', function () {
    $('#avatarDropdown').removeClass('show');
  });

  /* ═══════════════════════════════════════════════════
     TO-DO LIST
  ═══════════════════════════════════════════════════ */
  let todoIdCounter = 100;

  // Show / hide add task form
  $('#addTodoBtn').on('click', function () {
    const $form = $('#addTaskForm');
    $form.toggle();
    if ($form.is(':visible')) {
      $('#taskInput').focus();
    }
  });

  $('#cancelTaskBtn').on('click', function () {
    $('#addTaskForm').hide();
    $('#taskInput').val('');
  });

  // Save task
  $('#saveTaskBtn').on('click', function () {
    addTask();
  });

  $('#taskInput').on('keydown', function (e) {
    if (e.key === 'Enter') addTask();
    if (e.key === 'Escape') {
      $('#addTaskForm').hide();
      $(this).val('');
    }
  });

  function addTask() {
    const name = $('#taskInput').val().trim();
    const freq = $('#taskFrequency').val();
    if (!name) {
      $('#taskInput').addClass('is-invalid').focus();
      setTimeout(() => $('#taskInput').removeClass('is-invalid'), 1200);
      return;
    }

    todoIdCounter++;
    const badgeClass = {
      Daily:   'badge--daily',
      Weekly:  'badge--weekly',
      Monthly: 'badge--monthly',
      Yearly:  'badge--yearly'
    }[freq] || 'badge--daily';

    const $li = $(`
      <li class="todo-item" data-id="${todoIdCounter}">
        <button class="todo-star"><i class="bi bi-star"></i></button>
        <div class="todo-info">
          <span class="todo-name">${escHtml(name)}</span>
          <span class="todo-meta">Task Management • By : You</span>
        </div>
        <span class="todo-badge ${badgeClass}">${freq}</span>
        <button class="todo-delete" title="Delete"><i class="bi bi-x"></i></button>
      </li>
    `);

    $('#todoList').prepend($li);
    $('#taskInput').val('');
    $('#addTaskForm').hide();
    showToast('Task added!', 'success');
  }

  // Delete task
  $(document).on('click', '.todo-delete', function () {
    const $item = $(this).closest('.todo-item');
    $item.css({ opacity: 0, transform: 'translateX(20px)', transition: 'all .25s ease' });
    setTimeout(() => {
      $item.remove();
      showToast('Task removed.', 'danger');
    }, 250);
  });

  // Toggle star
  $(document).on('click', '.todo-star', function () {
    const $btn = $(this);
    const isStarred = $btn.hasClass('starred');
    if (isStarred) {
      $btn.removeClass('starred').html('<i class="bi bi-star"></i>');
    } else {
      $btn.addClass('starred').html('<i class="bi bi-star-fill"></i>');
      // Move starred item to top
      const $item = $btn.closest('.todo-item');
      $('#todoList').prepend($item);
    }
  });

  // Mark todo completed by clicking task name
  $(document).on('click', '.todo-name', function () {
    const $item = $(this).closest('.todo-item');
    $item.toggleClass('completed');
  });

  // Filter dropdown updates label
  $(document).on('click', '.filter-dropdown .dropdown-item', function () {
    const val = $(this).text();
    $(this).closest('.dropdown').find('.filter-btn').text(val);
    $(this).siblings().removeClass('active');
    $(this).addClass('active');
  });

  /* ═══════════════════════════════════════════════════
     FEED – VIEW ALL / UNREAD TABS
  ═══════════════════════════════════════════════════ */
  $('#viewAllTab').on('click', function () {
    $(this).addClass('active');
    $('#unreadTab').removeClass('active');
    $('#feedList .feed-item').show();
  });

  $('#unreadTab').on('click', function () {
    $(this).addClass('active');
    $('#viewAllTab').removeClass('active');
    $('#feedList .feed-item').hide();
    $('#feedList .feed-item--unread').show();
  });

  $('#markAllRead').on('click', function () {
    $('#feedList .feed-item--unread').each(function () {
      $(this).removeClass('feed-item--unread');
      $(this).find('.unread-label').remove();
    });
    $('#unreadTab').text('Unread (0)');
    $('.feed-count-badge').text('0').css('background', '#9ca3af');
    showToast('All notifications marked as read.', 'success');
  });

  /* ═══════════════════════════════════════════════════
     CREATE TASK MODAL
  ═══════════════════════════════════════════════════ */
  $('#modalCreateBtn').on('click', function () {
    const name = $('#modalTaskName').val().trim();
    const freq = $('#modalFrequency').val();

    if (!name) {
      $('#modalTaskName').addClass('is-invalid').focus();
      setTimeout(() => $('#modalTaskName').removeClass('is-invalid'), 1200);
      return;
    }

    todoIdCounter++;
    const badgeClass = {
      Daily:   'badge--daily',
      Weekly:  'badge--weekly',
      Monthly: 'badge--monthly',
      Yearly:  'badge--yearly'
    }[freq] || 'badge--daily';

    const by = $('#modalAssignedBy').val().trim() || 'You';
    const $li = $(`
      <li class="todo-item" data-id="${todoIdCounter}">
        <button class="todo-star"><i class="bi bi-star"></i></button>
        <div class="todo-info">
          <span class="todo-name">${escHtml(name)}</span>
          <span class="todo-meta">Task Management • By : ${escHtml(by)}</span>
        </div>
        <span class="todo-badge ${badgeClass}">${freq}</span>
        <button class="todo-delete" title="Delete"><i class="bi bi-x"></i></button>
      </li>
    `);

    $('#todoList').prepend($li);

    // Reset modal
    $('#modalTaskName, #modalAssignedBy').val('');
    bootstrap.Modal.getInstance($('#createTaskModal')[0]).hide();
    showToast(`Task "${name}" created!`, 'success');
  });

  // Clear modal on close
  $('#createTaskModal').on('hidden.bs.modal', function () {
    $(this).find('input').val('').removeClass('is-invalid');
  });

  /* ═══════════════════════════════════════════════════
     EVENT NAVIGATION (Upcoming Events)
  ═══════════════════════════════════════════════════ */
  let eventsPage = 0;
  const eventsPerPage = 2;
  const $eventItems = $('.event-item');
  const totalEvents = $eventItems.length;

  function renderEvents() {
    $eventItems.hide();
    $eventItems.slice(eventsPage * eventsPerPage, (eventsPage + 1) * eventsPerPage).show();
  }

  renderEvents();

  // Chevron buttons (prev/next)
  $(document).on('click', '.icon-nav-btn', function () {
    const dir = $(this).find('i').hasClass('bi-chevron-left') ? -1 : 1;
    const maxPage = Math.ceil(totalEvents / eventsPerPage) - 1;
    eventsPage = Math.max(0, Math.min(maxPage, eventsPage + dir));
    renderEvents();
  });

  /* ═══════════════════════════════════════════════════
     PROGRESS BAR ANIMATION ON LOAD
  ═══════════════════════════════════════════════════ */
  function animateProgressBars() {
    $('.progress-bar').each(function () {
      const target = $(this).attr('style').match(/width:\s*(\d+)%/)?.[1] || 0;
      $(this).css('width', 0).animate({ width: target + '%' }, 900);
    });
  }

  // Small delay to let DOM settle
  setTimeout(animateProgressBars, 400);

  /* ═══════════════════════════════════════════════════
     SMOOTH CARD HOVER SHADOWS
  ═══════════════════════════════════════════════════ */
  $(document).on('mouseenter', '.stat-card', function () {
    $(this).stop().css('transform', 'translateY(-3px)');
  }).on('mouseleave', '.stat-card', function () {
    $(this).stop().css('transform', 'translateY(0)');
  });

  /* ═══════════════════════════════════════════════════
     UTILITY: HTML Escape
  ═══════════════════════════════════════════════════ */
  function escHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /* ═══════════════════════════════════════════════════
     PAGE LOAD – animate panels in
  ═══════════════════════════════════════════════════ */
  $('.card-panel').each(function (i) {
    $(this).css({ opacity: 0, transform: 'translateY(16px)' })
      .delay(i * 60)
      .animate({ opacity: 1 }, {
        duration: 350,
        step: function (now) {
          const translateY = 16 * (1 - now);
          $(this).css('transform', `translateY(${translateY}px)`);
        }
      });
  });

});