# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.




this is read me 

plant-chatbot/
├── backend/
│   ├── controllers/
│   │   ├── uploadController.js   ← Parses Excel, saves to MongoDB
│   │   └── chatController.js     ← Handles chat questions
│   ├── models/
│   │   ├── PlantData.js          ← MongoDB schema for each row
│   │   └── UploadSession.js      ← Tracks upload metadata
│   ├── middleware/
│   │   └── upload.js             ← Multer config for file uploads
│   ├── routes/
│   │   ├── uploadRoutes.js
│   │   └── chatRoutes.js
│   ├── server.js                 ← Main entry point
│   ├── .env                      ← Your secrets (DO NOT commit this)
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── ChatBox.js        ← Chat UI component
    │   │   └── FileUpload.js     ← Upload UI component
    │   ├── services/
    │   │   └── api.js            ← Axios API calls
    │   ├── App.js
    │   └── index.js
    └── package.json