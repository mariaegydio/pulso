
-- 1. GOALS
CREATE TABLE goals (
    id INT IDENTITY(1,1) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    target_value FLOAT,
    current_value FLOAT,
    unit VARCHAR(30),
    start_date DATE,
    due_date DATE,
    status VARCHAR(30) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    user_id INT NOT NULL,
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_goals_users
        FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 2. HABITS
CREATE TABLE habits (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    frequency VARCHAR(30) NOT NULL,
    color VARCHAR(20),
    is_active BIT NOT NULL DEFAULT 1,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_habits_users
        FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 3. CATEGORIES
CREATE TABLE categories (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(20),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_categories_users
        FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 4. TASKS
CREATE TABLE tasks (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    status VARCHAR(30) NOT NULL,
    priority VARCHAR(20),
    due_date DATE,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    goal_id INT NULL,
    habit_id INT NULL,
    completed_at DATETIME2 NULL,
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

    CONSTRAINT FK_tasks_users
        FOREIGN KEY (user_id) REFERENCES users(id),

    CONSTRAINT FK_tasks_goals
        FOREIGN KEY (goal_id) REFERENCES goals(id),

    CONSTRAINT FK_tasks_habits
        FOREIGN KEY (habit_id) REFERENCES habits(id)
);

-- 5. GOALS PROGRESS
CREATE TABLE goals_progress (
    id INT IDENTITY(1,1) PRIMARY KEY,
    progress_value FLOAT NOT NULL,
    recorded_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    notes VARCHAR(500),
    goal_id INT NOT NULL,

    CONSTRAINT FK_goals_progress_goals
        FOREIGN KEY (goal_id) REFERENCES goals(id)
);

-- 6. HABIT LOGS
CREATE TABLE habit_logs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    habit_id INT NOT NULL,
    completed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    notes VARCHAR(500),

    CONSTRAINT FK_habit_logs_habits
        FOREIGN KEY (habit_id) REFERENCES habits(id)
);

-- 7. TASK CATEGORIES
CREATE TABLE task_categories (
    task_id INT NOT NULL,
    category_id INT NOT NULL,

    CONSTRAINT PK_task_categories
        PRIMARY KEY (task_id, category_id),

    CONSTRAINT FK_task_categories_tasks
        FOREIGN KEY (task_id) REFERENCES tasks(id),

    CONSTRAINT FK_task_categories_categories
        FOREIGN KEY (category_id) REFERENCES categories(id)
);
