import type { VerifiedAccountKey, LightBoatBusinessActions, LightBoatError, HidePreviewState, HideSubmissionState, HideSubmissionOutcome, NavigatorMessageRow, LightBoatController, StorageCheckupItem } from '../src/types/contract'
declare const actions: LightBoatBusinessActions
declare const old: Extract<HidePreviewState,{status:'ready_single'}>
declare const unknown: Extract<HideSubmissionOutcome,{stage:'outcome_unknown'}>
declare const controller: LightBoatController
declare const hidden: Extract<NavigatorMessageRow,{kind:'non_eligible_or_hidden'}>
declare const key: StorageCheckupItem

const forged = {confirmationToken:old.confirmationToken,previewRevision:old.previewRevision,start:1,end:8}
// @ts-expect-error 合法确认也不允许附带另一组目标
actions.confirmHide(forged)
// @ts-expect-error 裸范围
actions.confirmHide({start: 1,end: 3})
// @ts-expect-error 命令文本
actions.confirmHide('/hide 1-3')
// @ts-expect-error 布尔值不能签发授权
actions.confirmHide(true)
// @ts-expect-error 业务调用不应能读出确认令牌字符串
const text: string = old.confirmationToken
// @ts-expect-error 错误不允许夹带原值
const leak: LightBoatError = {code:'access_denied',scope:'cleaner',message:'raw storage value',retryable:false,readonlyFallback:true}
// @ts-expect-error 结果未知不能进入空闲
const idle: HideSubmissionState = {status:'idle',lastOutcome:unknown}
const leakedRow = {...hidden,snippet:'full text'}
// @ts-expect-error 隐藏行不可附加摘要
const row: NavigatorMessageRow = leakedRow
const leakedKey = {...key,value:'private'}
// @ts-expect-error 体检行不得含原值
const item: StorageCheckupItem = leakedKey
// @ts-expect-error 字体 ID 禁止普通字符串
actions.selectBodyFont('default-user')
// @ts-expect-error 直通控制器不允许配业务动作
const unsafe: LightBoatController = {...controller,mode:'url_forced_safe',actions}

declare const submitted: Extract<HideSubmissionOutcome,{stage:'submitted';mode:'single'}>
// @ts-expect-error 已提交单楼不能声称提交两条
const double: HideSubmissionOutcome = {...submitted,targetCount:2}
// @ts-expect-error 无账户证据的回退字符串没有权限
const partition: VerifiedAccountKey = 'default-user'
if(controller.mode==='url_forced_safe') {
  // @ts-expect-error 强制直通无提交动作
  controller.actions.confirmHide(old)
}
// @ts-expect-error 单楼范围不能由外部裸数字拼接
const single: typeof old = {...old,targetRange:{start:1,end:2}}
