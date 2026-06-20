# My Table Task

一个基于 **React 18 + TypeScript + Vite** 的变量表（Variable Table）编辑器，用于浏览、编辑、校验 PLC / 工业控制场景中的变量定义。表格基于 AG Grid 实现，状态管理使用 Zustand，样式基于 Tailwind CSS，单元测试使用 Vitest。

## 功能特性

- 📋 **变量表编辑**：基于 AG Grid Community，支持行内编辑、选中、批量删除等操作
- ➕ **变量管理**：新增 / 删除变量，自动维护递增的 `index` 序号，至少保留 1 行
- 🔤 **类型系统**：支持 `BOOL` 与 `INT` 两种数据类型；切换类型时自动重置默认值
  - `BOOL` 默认值：`TRUE`
  - `INT` 默认值：`0`
- ✅ **字段校验**：
  - 名称不能为空，且不能与其它变量重名（不区分大小写）
  - `BOOL` 默认值必须为 `true / false ` 之一
  - `INT` 默认值必须为整数，且范围在 INT32 区间（`-2147483648` ~ `2147483647`）
- 🧰 **工具栏**：新增变量、删除选中、一键全量校验等操作
- 💬 **错误提示**：在出错单元格下方以气泡形式展示具体错误信息
- 🧪 **单元测试**：覆盖核心 store 与校验规则

启动后，内置 3 条种子数据 `Start` / `Stop` / `Count`，可直接体验增删改与校验流程。

---

## 一、环境要求

在开始之前，请确保本地已安装以下环境：

| 工具 | 版本要求 | 说明 |
| --- | --- | --- |
| Node.js | >= 18.0.0（推荐 20.x LTS） | 运行环境 |
| 包管理器 | npm / yarn / pnpm 任选其一 | 本文档以 npm 为例 |
| 浏览器 | Chrome / Edge / Firefox 现代版本 | 推荐 Chrome 90+ |

检查环境：

```bash
node -v
npm -v
```

---

## 二、项目运行方法

### 1. 克隆项目

```bash
git clone https://github.com/hxmia/my_table_task.git

cd my_table_task
```

### 2. 安装依赖

使用 npm：

```bash
npm install
```

或使用 yarn：

```bash
yarn install
```

或使用 pnpm：

```bash
pnpm install
```

> 说明：项目使用 `ag-grid-community` / `ag-grid-react` / `zustand` / `react@18` 等依赖，请确保网络能正常访问 npm 仓库。首次安装可能需要 1~3 分钟。

### 3. 启动开发服务器

```bash
npm run dev
```

启动成功后，控制台会输出类似下面的信息：

```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://<your-ip>:5173/
```

在浏览器中访问 [http://localhost:5173/](http://localhost:5173/) 即可看到变量表编辑器界面。

### 4. 常用脚本说明

在 `package.json` 中定义了以下脚本：

| 命令 | 功能 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器（自带 HMR 热更新） |
| `npm run build` | 先执行 TypeScript 类型检查（`tsc -b`），再使用 Vite 构建生产版本到 `dist/` 目录 |
| `npm run preview` | 本地预览已构建好的生产包（需先执行 `npm run build`） |
| `npm run lint` | 使用 ESLint 检查代码质量 |
| `npm run test` | 使用 Vitest 运行全部单元测试（单次运行） |
| `npm run test:watch` | 使用 Vitest 进入监听模式，适合开发过程中反复测试 |

### 5. 构建并预览生产包

```bash
npm run build
npm run preview
```

构建产物位于 `dist/` 目录，可直接部署到任意静态服务器（Nginx、Apache、对象存储等）。

### 6. 常见问题

- **端口被占用**：Vite 默认使用 `5173` 端口，若已被占用，控制台会自动切换到下一个可用端口；也可手动指定 `npm run dev -- --port 3000`。
- **依赖安装失败**：可尝试删除 `node_modules` 与 `package-lock.json` 后重新 `npm install`，或切换 npm 镜像源（如 `npm config set registry https://registry.npmmirror.com`）。
- **TypeScript 类型错误**：本项目开启了严格模式，请使用 Node.js 18+ 与符合版本要求的 TypeScript。

---

## 三、项目结构说明

```
my_table_task/
├── .gitignore                 # Git 忽略规则
├── eslint.config.js           # ESLint 9 扁平化配置
├── index.html                 # Vite 入口 HTML
├── package.json               # 项目元信息与 npm 脚本
├── postcss.config.js          # PostCSS 配置（Tailwind / Autoprefixer）
├── tailwind.config.js         # Tailwind CSS 配置
├── tsconfig.json              # TypeScript 根配置（项目引用入口）
├── tsconfig.app.json          # 用于 src 应用的 TS 配置
├── tsconfig.node.json         # 用于 Vite 配置文件的 TS 配置
├── vite.config.ts             # Vite 配置（包含 @ → src 的别名）
├── vitest.config.ts           # Vitest 测试配置
├── public/                    # 静态资源（不经 Vite 处理，直接拷贝到产物）
└── src/
    ├── main.tsx               # 应用入口：挂载 React 根组件
    ├── App.tsx                # 顶层布局：Header / VariableTable / StatusBar
    ├── App.css                # 应用级样式
    ├── index.css              # 全局样式 + Tailwind 指令
    ├── vite-env.d.ts          # Vite 环境变量类型声明
    ├── assets/                # 图片、字体等静态资源
    ├── components/            # 通用 / 业务组件
    │   ├── Header.tsx         # 顶部标题栏
    │   ├── StatusBar.tsx      # 底部状态栏
    │   ├── ResizeHandle.tsx   # 可拖拽分隔条（用于面板宽度调整）
    │   ├── LadderEditor.tsx   # 梯形图编辑器
    │   ├── ProjectTree.tsx    # 项目目录树
    │   └── VariableTable/     # 变量表模块（核心）
    │       ├── index.tsx              # 变量表主组件（基于 AG Grid）
    │       ├── TableToolbar.tsx       # 表格上方工具栏（新增 / 删除 / 校验等）
    │       └── ValidationMessage.tsx  # 校验失败时的错误提示气泡
    ├── store/                 # 全局状态管理（Zustand）
    │   ├── useVariableStore.ts        # 变量表 store：增删改查、校验状态
    │   └── useVariableStore.test.ts   # store 的单元测试
    ├── types/                 # 业务 / 领域类型定义
    │   └── variable.ts        # Variable / DataType / ValidationError 等类型
    ├── utils/                 # 工具函数
    │   ├── validation.ts              # 变量名校重、值类型校验等规则
    │   └── validation.test.ts         # 校验逻辑的单元测试
    └── test/
        └── setup.ts           # Vitest 全局测试 setup（注册 jest-dom 等）
```

### 目录设计要点

- **`src/components/`**：所有 React 组件都集中在此。`VariableTable/` 是一个独立子模块，把核心表格相关的组件聚合在一起，方便后续扩展。
- **`src/store/`**：使用 Zustand 维护变量表的状态，包括变量列表、选中行、校验错误信息等。任何组件都可以通过 `useVariableStore` 选择性地订阅所需状态。
- **`src/types/`**：领域模型集中定义，避免散落在各组件中导致类型不一致。
- **`src/utils/`**：纯函数工具（校验、格式化等），便于单独编写单元测试。
- **`src/test/setup.ts`**：Vitest 的全局 setup 文件，测试用例可以直接使用 `@testing-library/jest-dom` 提供的 DOM 断言 API。

### 路径别名

`vite.config.ts` 中配置了：

```ts
resolve: {
  alias: {
    '@': resolve(__dirname, './src'),
  },
}
```

因此在代码中可以直接通过 `@/components/Header` 这种方式引入 `src/components/Header.tsx`，无需写冗长的相对路径。

---

## 四、技术栈一览

| 类别 | 选型 | 用途 |
| --- | --- | --- |
| 框架 | React 18 | UI 框架 |
| 语言 | TypeScript 5.6 | 类型安全 |
| 构建工具 | Vite 5 | 开发服务器 / 生产构建 |
| 表格组件 | AG Grid Community 35 + ag-grid-react | 高性能表格 |
| 状态管理 | Zustand 5 | 轻量级全局状态 |
| 样式方案 | Tailwind CSS 3 + PostCSS | 原子化 CSS |
| 代码规范 | ESLint 9 + typescript-eslint | 静态检查 |
| 单元测试 | Vitest 1.6 + Testing Library | 组件与逻辑测试 |

---

## 五、开发约定（建议）

- 新增组件请放到 `src/components/` 下对应业务模块中，保持职责单一。
- 新增领域类型请放到 `src/types/`，避免类型重复定义。
- 工具函数尽量保持纯函数，并配套编写 `*.test.ts` 单元测试。
- 提交前请运行 `npm run lint` 与 `npm run test`，保证基本质量。

---

## 六、License

本项目仅供学习与内部使用，如需对外发布请补充相应 License 说明。