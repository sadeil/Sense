import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TETA_CHAT_SCRIPT = path.join(__dirname, 'smart_voice_api.py')

export function getReplyFromPython(message, state = "INITIAL") {
  return new Promise((resolve) => {
    if (!fs.existsSync(TETA_CHAT_SCRIPT)) {
      resolve({ status: "DONE", reply: "ملف الذكاء مفقود.", audio_b64: null });
      return;
    }

    const python = process.platform === 'win32' ? 'python' : 'python3'
    const args = [TETA_CHAT_SCRIPT, String(message).trim(), state]
    const proc = spawn(python, args, { cwd: __dirname }) 
    
    let stdout = ''
    let done = false
    
    const finish = (result) => {
      if (done) return
      done = true
      try { proc.kill() } catch (_) {}
      resolve(result)
    }
    
    const t = setTimeout(() => finish({ status: "DONE", reply: "Timeout error.", audio_b64: null }), 15000)
    
    proc.stdout?.on('data', (chunk) => { stdout += chunk.toString() })
    proc.stderr?.on('data', (chunk) => { console.error("PYTHON ERROR:", chunk.toString()) })
    
    proc.on('close', () => {
      clearTimeout(t)
      if (done) return
      done = true
      try {
        const jsonStart = stdout.indexOf('{');
        const jsonEnd = stdout.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1) {
          const jsonStr = stdout.substring(jsonStart, jsonEnd + 1);
          const parsed = JSON.parse(jsonStr);
          resolve(parsed); 
        } else {
          resolve({ status: "DONE", reply: "عفواً، صار خطأ بالاتصال.", audio_b64: null });
        }
      } catch (e) {
        resolve({ status: "DONE", reply: "عفواً، صار خطأ بالاتصال.", audio_b64: null });
      }
    })
  })
}

// THE CATCH-ALL EXPORTS THAT STOP THE CRASH
export async function getReply(message, childName, state = "INITIAL") {
  return await getReplyFromPython(message, state);
}

export async function getSupportiveReply(message, state = "INITIAL") {
  return await getReplyFromPython(message, state);
}