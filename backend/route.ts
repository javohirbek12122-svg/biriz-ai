import { env } from "cloudflare:workers"
import { getChatGPTUser } from "../../chatgpt-auth"
import { storeRequest } from "../../../lib/store.mjs"
export const dynamic = "force-dynamic"
async function handle(req: Request) {
 const identity = await getChatGPTUser()
 return storeRequest(req,env.DB,identity?.userId)
}
export {handle as GET,handle as PUT}
