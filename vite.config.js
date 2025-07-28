import react from '@vitejs/plugin-react-swc';
import path from 'path';
import { defineConfig } from 'vite';
import UnoCSS from 'unocss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), UnoCSS(), viteSingleFile()],
    resolve: {
        alias: {
            '@': path.resolve('./src'),
        },
    },
    build: {
        // 打包成单个文件
        minify: true,
    },
});
