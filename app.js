// DOM 요소 선택
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const errorMessage = document.getElementById('error-message');
const filterBtns = document.querySelectorAll('.filter-btn');

let currentFilter = 'all'; // 기본 필터 상태: 전체 ('all', 'active', 'completed')

// 필터 버튼 클릭 이벤트 리스너 추가
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // 모든 탭의 active 클래스 제거
        filterBtns.forEach(b => b.classList.remove('active'));
        // 선택된 탭에 active 클래스 추가
        btn.classList.add('active');
        
        // 현재 필터 상태 업데이트 및 목록 필터링 실행
        currentFilter = btn.dataset.filter;
        filterTodos();
    });
});

// 현재 필터 상태에 따라 Todo 항목들을 보여주거나 숨기는 함수
function filterTodos() {
    const items = document.querySelectorAll('.todo-item');
    items.forEach(item => {
        const isCompleted = item.classList.contains('completed');
        
        switch (currentFilter) {
            case 'all':
                item.classList.remove('hidden');
                break;
            case 'active':
                if (isCompleted) item.classList.add('hidden');
                else item.classList.remove('hidden');
                break;
            case 'completed':
                if (isCompleted) item.classList.remove('hidden');
                else item.classList.add('hidden');
                break;
        }
    });
}

// Todo 추가 이벤트 리스너 (버튼 클릭 및 Enter 키 입력)
addBtn.addEventListener('click', handleAddTodo);
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleAddTodo();
    }
});

// Todo 항목을 추가하는 메인 함수
function handleAddTodo() {
    const text = todoInput.value.trim();

    // 입력값이 비어있는 경우 검증 및 안내 메시지 표시
    if (text === '') {
        showError('할 일을 입력해주세요.');
        return;
    }

    // 에러 메시지 숨기기 및 입력창 초기화
    hideError();
    todoInput.value = '';

    // 새로운 Todo DOM 요소 생성 및 목록에 추가
    const todoItem = createTodoElement(text);
    todoList.appendChild(todoItem);

    // 새 항목 추가 후 현재 필터 상태 다시 적용
    filterTodos();
}

// 에러 메시지를 표시하는 함수
function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.classList.add('show');
    todoInput.focus();
}

// 에러 메시지를 숨기는 함수
function hideError() {
    errorMessage.classList.remove('show');
}

// 개별 Todo 요소(li)를 생성하는 함수
function createTodoElement(text) {
    const li = document.createElement('li');
    li.className = 'todo-item';

    // 내용 영역 생성 (텍스트)
    const contentDiv = document.createElement('div');
    contentDiv.className = 'todo-content';

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = text;

    contentDiv.appendChild(textSpan);

    // 버튼 그룹 영역 생성
    const buttonGroup = document.createElement('div');
    buttonGroup.className = 'button-group';

    // 1. 완료 버튼
    const completeBtn = document.createElement('button');
    completeBtn.className = 'action-btn complete-btn';
    completeBtn.textContent = '완료';
    completeBtn.addEventListener('click', () => {
        // 완료 상태 토글 (취소선 적용)
        li.classList.toggle('completed');
        // 완료 상태 변경 시 필터 즉시 재적용
        filterTodos();
    });

    // 2. 수정 버튼
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit-btn';
    editBtn.textContent = '수정';
    editBtn.addEventListener('click', () => {
        enableEditMode(li, textSpan, contentDiv, buttonGroup, editBtn);
    });

    // 3. 삭제 버튼
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.textContent = '삭제';
    deleteBtn.addEventListener('click', () => {
        // 해당 Todo 항목 삭제
        li.remove();
    });

    // 버튼들을 그룹에 추가
    buttonGroup.appendChild(completeBtn);
    buttonGroup.appendChild(editBtn);
    buttonGroup.appendChild(deleteBtn);

    // 전체 요소를 li에 조립
    li.appendChild(contentDiv);
    li.appendChild(buttonGroup);

    return li;
}

// 수정 모드로 전환하는 함수
function enableEditMode(li, textSpan, contentDiv, buttonGroup, editBtn) {
    // 이미 수정 중이면 무시
    if (li.classList.contains('editing')) return;
    
    li.classList.add('editing');

    // 기존 텍스트를 숨기고 입력창을 생성하여 표시
    const currentText = textSpan.textContent;
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'edit-input';
    editInput.value = currentText;

    // span 태그를 input 태그로 교체
    contentDiv.replaceChild(editInput, textSpan);
    editInput.focus();

    // 기존 수정 버튼을 '저장' 역할을 하는 버튼으로 교체
    const saveBtn = editBtn.cloneNode(true); // 이벤트가 복사되지 않은 복제본 생성
    saveBtn.textContent = '저장';
    saveBtn.className = 'action-btn save-btn';
    buttonGroup.replaceChild(saveBtn, editBtn);

    // 수정 내용 저장 로직
    const saveHandler = () => {
        const newText = editInput.value.trim();
        
        // 입력값이 비어있으면 경고창 표시 후 중단
        if (newText === '') {
            alert('수정할 내용을 입력해주세요.');
            editInput.focus();
            return;
        }

        // 텍스트 업데이트 및 입력창을 다시 span 태그로 복구
        textSpan.textContent = newText;
        contentDiv.replaceChild(textSpan, editInput);
        
        // 버튼을 다시 '수정' 버튼으로 복구
        buttonGroup.replaceChild(editBtn, saveBtn);
        li.classList.remove('editing');
    };

    // 저장 버튼 클릭 시 저장 이벤트 발생
    saveBtn.addEventListener('click', saveHandler);

    // 엔터 키 입력 시 저장 이벤트 발생
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveHandler();
        }
    });
}
