# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Vue 3 + TypeScript frontend application for an online judge system (SOJ). The application features:

- **Problem solving platform**: Users can view, solve, and submit coding problems
- **Post/Discussion system**: Community features for posts and comments
- **Administrative functions**: Problem management, announcements, and user management
- **Data visualization**: Personal statistics and charts using ECharts

## Development Commands

### Setup and Development
```bash
npm install                    # Install dependencies
npm run serve                  # Start development server with hot reload
npm run build                  # Build for production
npm run lint                   # Run ESLint and fix issues
```

### API Code Generation
```bash
npm run codegen               # Generate TypeScript API clients from OpenAPI spec
                             # Requires backend running at localhost:8081
```

## Architecture

### Core Framework Stack
- **Vue 3** with Composition API (`<script setup>`)
- **TypeScript** for type safety
- **Vue Router 4** for routing with role-based access control
- **Vuex 4** for state management
- **Arco Design Vue** as the primary UI component library
- **Ant Design Vue** for some components
- **Monaco Editor** for code editing with syntax highlighting

### Key Architectural Patterns

#### Generated API Layer
- All API interactions use auto-generated TypeScript clients in `/generated/`
- Services are generated from OpenAPI spec and imported as `Service` from `generated`
- Models are strongly typed and imported from `generated/models/`

#### Access Control System
- Role-based authentication with `AccessEnum` (NOT_LOGIN, USER, ADMIN)
- Router guards in `src/access/index.ts` handle authentication and authorization
- `checkAccess` function validates user permissions before route access

#### State Management
- User authentication state managed in `src/store/user.ts`
- Login state persisted and auto-restored on app initialization
- Uses Vuex with namespaced modules

#### Layout System
- Conditional layout rendering: `UserLayout` for `/user/*` routes, `BasicLayout` for everything else
- Global header, footer, and navigation components
- Responsive design with Arco Design components

### Directory Structure

#### Core Application
- `src/components/`: Reusable UI components (CodeEditor, MdEditor, etc.)
- `src/views/`: Page-level components organized by feature
- `src/layouts/`: Layout wrapper components
- `src/router/`: Route definitions and navigation guards
- `src/store/`: Vuex store modules
- `src/access/`: Authentication and authorization logic

#### Feature Areas
- `src/views/question/`: Problem-related pages (solving, management, submissions)
- `src/views/post/`: Discussion/post functionality
- `src/views/user/`: Authentication pages
- `src/views/workplace/`: Personal dashboard and statistics
- `src/views/announcement/`: System announcements

#### Utilities
- `src/plugins/axios.ts`: HTTP client configuration with interceptors
- `src/hooks/`: Reusable composition functions
- `src/types/`: TypeScript type definitions
- `src/theme/`: Less styling and theme configuration

### Key Dependencies

#### Editing and Markdown
- **Monaco Editor**: Code editing with syntax highlighting
- **ByteMD**: Markdown editor with plugins (GFM, syntax highlighting)
- **md-editor-v3**: Alternative markdown editor

#### Data Visualization
- **ECharts + vue-echarts**: Charts and data visualization
- **xlsx**: Excel file handling

#### Utilities
- **moment.js**: Date/time handling
- **axios**: HTTP client with credential support

## Development Notes

### Code Generation Workflow
1. Ensure backend is running on localhost:8081
2. Run `npm run codegen` to update API clients
3. Generated files will be updated in `/generated/` directory
4. Import services and models from generated code

### Monaco Editor Integration
- Monaco Editor is configured via webpack plugin in `vue.config.js`
- Used for code editing in problem-solving interface
- Supports syntax highlighting and IntelliSense

### Styling Approach
- Uses Less for preprocessing
- Arco Design theme customization in `src/theme/index.less`
- Component-scoped styles with `<style lang="less">`

### Authentication Flow
1. User accesses protected route
2. Router guard checks authentication status
3. If not logged in, redirects to login with return URL
4. After login, user is redirected back to original destination
5. Role-based access control prevents unauthorized access

### Build Configuration
- TypeScript configuration supports path aliases (`@/*` → `src/*`)
- Monaco Editor webpack plugin for proper bundling
- ESLint with TypeScript and Vue support
- Prettier for code formatting