import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type {
  ChatScopeToken,
  CleanupToken,
  HideConfirmationToken,
  LightBoatController,
  LightBoatState,
  LocalFontSummary,
  PortableBackup,
  PreviewRevision,
  UnhideToken,
} from '../types/contract';
import { LIGHTBOAT_META } from '../types/contract';
import { formatError, formatPreferenceBanner, formatTruncationReason } from './copy';
import type { ViewportMetrics } from './viewport';
import { CleanupConfirmModal } from './components/CleanupConfirmModal';
import { CommandPaletteModal, type PaletteCommand } from './components/CommandPaletteModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { HidePreviewModal, isHidePreviewModalOpen } from './components/HidePreviewModal';
import { RecoveryView } from './components/RecoveryView';
import { UnhidePreviewModal } from './components/UnhidePreviewModal';
import { FluidityTab } from './tabs/FluidityTab';
import { ContextTab } from './tabs/ContextTab';
import { TypographyTab } from './tabs/TypographyTab';
import { CleanerTab } from './tabs/CleanerTab';
import { OverviewTab } from './tabs/OverviewTab';

export type LightBoatTabId = 'overview' | 'fluidity' | 'context' | 'typography' | 'cleaner';

export interface AppProps {
  readonly controller: LightBoatController;
  readonly viewport: ViewportMetrics;
  readonly onClose: () => void;
  readonly shadowRoot: ShadowRoot;
  readonly registerLayerHandlers?: (handlers: {
    readonly focusActiveLayer: () => void;
    readonly handleExternalEscape: () => void;
    readonly enforceTopmostFocus: (target: Node | null) => void;
  }) => void;
}

type ConfirmAction =
  | null
  | { readonly kind: 'delete_font'; readonly font: LocalFontSummary; readonly boundInLayers: boolean }
  | { readonly kind: 'reset_prefs' }
  | { readonly kind: 'enter_safe_mode' }
  | {
      readonly kind: 'clear_pins';
      readonly scope: ChatScopeToken;
      readonly pinCount: number;
      readonly protectedCount: number;
    }
  | {
      readonly kind: 'auto_step_auth';
      readonly scope: ChatScopeToken;
      readonly keep: number;
      readonly threshold: number;
    };

const TABS: readonly { readonly id: LightBoatTabId; readonly full: string; readonly short: string }[] = [
  { id: 'overview', full: '总览', short: '总览' },
  { id: 'fluidity', full: '流畅', short: '流畅' },
  { id: 'context', full: '藏楼', short: '藏楼' },
  { id: 'typography', full: '阅读', short: '阅读' },
  { id: 'cleaner', full: '存储', short: '存储' },
];

function isEditableElement(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return el.isContentEditable;
}

function isDirectFirstSummary(el: HTMLElement): boolean {
  const parent = el.parentElement;
  if (!parent || parent.tagName !== 'DETAILS') return false;
  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    if (child && child.tagName === 'SUMMARY') {
      return child === el;
    }
  }
  return false;
}

function isElementVisible(el: HTMLElement | null, boundary?: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if (el.hasAttribute('disabled')) return false;
  if (el.tagName === 'SUMMARY' && !isDirectFirstSummary(el)) return false;

  const win = el.ownerDocument.defaultView;
  let cur: HTMLElement | null = el;
  let childInDetails: HTMLElement | null = null;
  while (cur) {
    if (cur.hasAttribute('hidden') || cur.hasAttribute('inert') || (cur as HTMLElement & { inert?: boolean }).inert) {
      return false;
    }
    const st = win?.getComputedStyle(cur);
    if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
    if (cur.tagName === 'DETAILS' && !(cur as HTMLDetailsElement).open && childInDetails) {
      if (childInDetails.tagName !== 'SUMMARY' || !isDirectFirstSummary(childInDetails)) {
        return false;
      }
    }
    if (boundary && cur === boundary) break;
    childInDetails = cur;
    cur = cur.parentElement;
  }

  // 真实排版浏览器下复核实际布局矩形；无排版合成环境（jsdom）根容器自身无矩形则跳过几何判空
  if (boundary && typeof boundary.getClientRects === 'function' && boundary.getClientRects().length > 0) {
    if (el.getClientRects().length === 0) return false;
  }
  return true;
}

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  const selector = [
    'button:not([disabled])',
    'a[href]',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'details > summary',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter((el) => isElementVisible(el, root));
}

export function App(props: AppProps) {
  const { controller, viewport, onClose, shadowRoot, registerLayerHandlers } = props;

  const [state, setState] = useState<LightBoatState>(() => controller.getState());
  const [activeTab, setActiveTab] = useState<LightBoatTabId>('overview');
  const [overviewAdvancedOpen, setOverviewAdvancedOpen] = useState(false);
  const [advancedFocusSeq, setAdvancedFocusSeq] = useState(0);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [globalNotice, setGlobalNotice] = useState<{
    readonly tone: 'success' | 'warn' | 'danger';
    readonly text: string;
    readonly trialSession?: string;
  } | null>(null);
  const [hiddenInFlightRev, setHiddenInFlightRev] = useState<PreviewRevision | null>(null);
  const [exportPayload, setExportPayload] = useState<PortableBackup | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tabBtnRefs = useRef<Partial<Record<LightBoatTabId, HTMLButtonElement | null>>>({});

  // 按层记录实际触发元素，取消或被动过期后准确还焦，绝不掉回宿主 BODY（P1-04）
  const confirmTriggerRef = useRef<HTMLElement | null>(null);
  const previewTriggerRef = useRef<HTMLElement | null>(null);
  const paletteTriggerRef = useRef<HTMLElement | null>(null);
  const skipNextPaletteRestoreRef = useRef(false);
  const prevConfirmOpenRef = useRef(false);
  const prevPreviewOpenRef = useRef(false);
  const prevPaletteOpenRef = useRef(false);
  // 缩窄、切页或切聊会让输入框直接卸载，不能依赖迟到的 compositionend 解锁。
  const composingRef = useRef<Element | null>(null);
  const hasLiveComposition = () => {
    if (!composingRef.current?.isConnected) composingRef.current = null;
    return composingRef.current !== null;
  };
  const buttonPreBlockedRef = useRef(false);

  // P0-04：跨修订按住 Space/Enter 拦截器
  const heldSubmitKeyRef = useRef(false);
  const blockedUntilKeyUpRef = useRef(false);
  const prevPreviewRevRef = useRef<PreviewRevision | null>(null);
  const prevUnhideRevRef = useRef<PreviewRevision | null>(null);
  const prevCleanupTokenRef = useRef<CleanupToken | null>(null);
  const prevTabRef = useRef<LightBoatTabId>(activeTab);

  useEffect(() => {
    setState(controller.getState());
    return controller.subscribe((next) => setState(next));
  }, [controller]);

  // 面板打开时：初始焦点落在关闭按钮（绝不聚焦输入框），并主动复核一次上下文快照（P0-03）
  useEffect(() => {
    closeBtnRef.current?.focus();
    if (controller.mode === 'normal' && controller.actions.kind === 'business') {
      controller.actions.refreshContextSnapshot();
    }
  }, [controller]);

  // 监听窗口失焦，防止 Space/Enter 标志卡死
  useEffect(() => {
    const win = shadowRoot.host.ownerDocument.defaultView;
    if (!win) return;
    const onBlur = () => {
      composingRef.current = null;
      heldSubmitKeyRef.current = false;
      blockedUntilKeyUpRef.current = false;
    };
    const onWinKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        heldSubmitKeyRef.current = false;
        // 延迟至本轮 keyup/click 派发结束后再解除跨修订拦截
        queueMicrotask(() => {
          if (!heldSubmitKeyRef.current) {
            blockedUntilKeyUpRef.current = false;
          }
        });
      }
    };
    const onStart = (event: Event) => {
      composingRef.current = event.target instanceof Element ? event.target : null;
    };
    const onEnd = (event: Event) => {
      if (event.target === composingRef.current) composingRef.current = null;
    };
    const overlayEl = overlayRef.current;
    overlayEl?.addEventListener('compositionstart', onStart, true);
    overlayEl?.addEventListener('compositionend', onEnd, true);
    win.addEventListener('blur', onBlur);
    win.addEventListener('keyup', onWinKeyUp, true);
    return () => {
      overlayEl?.removeEventListener('compositionstart', onStart, true);
      overlayEl?.removeEventListener('compositionend', onEnd, true);
      win.removeEventListener('blur', onBlur);
      win.removeEventListener('keyup', onWinKeyUp, true);
    };
  }, [shadowRoot]);

  const normalActions =
    state.mode === 'normal' && controller.actions.kind === 'business' ? controller.actions : null;

  const currentPreviewRev =
    state.mode === 'normal' && isHidePreviewModalOpen(state.context.preview)
      ? state.context.preview.previewRevision
      : null;

  const currentUnhideRev =
    state.mode === 'normal' && state.context.unhidePreview.status !== 'idle'
      ? state.context.unhidePreview.previewRevision
      : null;

  const isSubmissionInFlight =
    state.mode === 'normal' &&
    (state.context.submission.status === 'prechecking' ||
      state.context.submission.status === 'in_flight');

  // 每次 previewRevision / unhideRevision 变更时，如果正按住 Space/Enter，立刻封锁本轮松键激活（P0-04）
  if (prevPreviewRevRef.current !== currentPreviewRev) {
    if (prevPreviewRevRef.current !== null && currentPreviewRev !== null && heldSubmitKeyRef.current) {
      blockedUntilKeyUpRef.current = true;
    }
    prevPreviewRevRef.current = currentPreviewRev;
  }
  if (prevUnhideRevRef.current !== currentUnhideRev) {
    if (prevUnhideRevRef.current !== null && currentUnhideRev !== null && heldSubmitKeyRef.current) {
      blockedUntilKeyUpRef.current = true;
    }
    prevUnhideRevRef.current = currentUnhideRev;
  }

  useEffect(() => {
    if (hiddenInFlightRev !== null && (currentPreviewRev !== hiddenInFlightRev || !isSubmissionInFlight)) {
      setHiddenInFlightRev(null);
    }
  }, [currentPreviewRev, hiddenInFlightRev, isSubmissionInFlight]);

  const activeCleanupPreview = state.mode === 'normal' ? state.cleaner.preview : null;
  prevCleanupTokenRef.current = activeCleanupPreview?.token ?? null;

  // 切出 Tab 时废止未确认清理票据 / 取消未完成总览采样
  useEffect(() => {
    if (prevTabRef.current === 'cleaner' && activeTab !== 'cleaner') {
      if (prevCleanupTokenRef.current !== null && controller.actions.kind === 'business') {
        controller.actions.cancelCleanup(prevCleanupTokenRef.current);
      }
      setExportPayload(null);
    }
    if (prevTabRef.current === 'overview' && activeTab !== 'overview') {
      setAdvancedFocusSeq(0);
      if (controller.actions.kind === 'business') {
        controller.actions.cancelOverview();
      }
    }
    prevTabRef.current = activeTab;
  }, [activeTab, controller]);

  // 面板卸载时废止挂起清理票据、取消未完成总览采样并释放瞬态导出载荷
  useEffect(() => {
    return () => {
      if (controller.actions.kind === 'business') {
        controller.actions.cancelOverview();
        if (prevCleanupTokenRef.current !== null) {
          controller.actions.cancelCleanup(prevCleanupTokenRef.current);
        }
      }
    };
  }, [controller]);

  const hideModalVisible =
    state.mode === 'normal' &&
    isHidePreviewModalOpen(state.context.preview) &&
    currentPreviewRev !== hiddenInFlightRev;

  const unhideModalVisible = state.mode === 'normal' && state.context.unhidePreview.status !== 'idle';
  const cleanupModalVisible = activeCleanupPreview !== null;
  const canUseCommandPalette = state.mode === 'normal' && !viewport.narrow && viewport.commandPaletteEligible;
  const paletteVisible = paletteOpen && canUseCommandPalette;

  const hasSubModal =
    confirmAction !== null ||
    hideModalVisible ||
    unhideModalVisible ||
    cleanupModalVisible ||
    paletteVisible;

  const restoreFocusWithinShadow = (preferred: HTMLElement | null) => {
    if (isElementVisible(preferred, shellRef.current) && shadowRoot.contains(preferred)) {
      preferred.focus();
      return;
    }
    if (isElementVisible(closeBtnRef.current, shellRef.current)) {
      closeBtnRef.current.focus();
      return;
    }
    shellRef.current?.focus();
  };

  // 布局期失去桌面命令资格或离开正常模式时立即清空命令状态并还焦关闭按钮，杜绝缩窄假死或回宽复活（P1-03）
  useLayoutEffect(() => {
    const shell = shellRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (shell) {
      shell.inert = hasSubModal;
    }
    if (paletteOpen && !canUseCommandPalette) {
      paletteTriggerRef.current = null;
      skipNextPaletteRestoreRef.current = false;
      setPaletteOpen(false);
      if (confirmAction === null && !hideModalVisible && !unhideModalVisible && !cleanupModalVisible) {
        restoreFocusWithinShadow(closeBtnRef.current);
      }
    }
  }, [hasSubModal, paletteOpen, canUseCommandPalette, confirmAction, hideModalVisible, unhideModalVisible, cleanupModalVisible]);

  // 二级 ConfirmDialog 关闭后还焦给实际触发按钮（P1-04）
  useEffect(() => {
    const isOpen = confirmAction !== null;
    if (prevConfirmOpenRef.current && !isOpen) {
      const target = confirmTriggerRef.current;
      confirmTriggerRef.current = null;
      restoreFocusWithinShadow(target);
    }
    prevConfirmOpenRef.current = isOpen;
  }, [confirmAction]);

  // 预览弹窗关闭或被动过期（如 MESSAGE_UPDATED）后立即补焦，防止焦点跌回宿主 BODY（P1-04）
  useEffect(() => {
    if (!prevPreviewOpenRef.current && hideModalVisible) {
      const active = shadowRoot.activeElement;
      previewTriggerRef.current = active instanceof HTMLElement ? active : null;
    } else if (prevPreviewOpenRef.current && !hideModalVisible) {
      const target = previewTriggerRef.current;
      previewTriggerRef.current = null;
      if (confirmAction === null) {
        restoreFocusWithinShadow(target);
      }
    }
    prevPreviewOpenRef.current = hideModalVisible;
  }, [hideModalVisible, confirmAction, shadowRoot]);

  // 快捷命令面板关闭后还焦给实际触发元素（深链主动接管焦点时跳过旧触发还焦）
  useEffect(() => {
    if (prevPaletteOpenRef.current && !paletteVisible) {
      const target = paletteTriggerRef.current;
      paletteTriggerRef.current = null;
      const skip = skipNextPaletteRestoreRef.current;
      skipNextPaletteRestoreRef.current = false;
      if (!skip && confirmAction === null && !hideModalVisible && !unhideModalVisible && !cleanupModalVisible) {
        restoreFocusWithinShadow(target);
      }
    }
    prevPaletteOpenRef.current = paletteVisible;
  }, [paletteVisible, confirmAction, hideModalVisible, unhideModalVisible, cleanupModalVisible]);

  const hasOpenHostDialog = (): boolean => {
    const hostDoc = shadowRoot.host.ownerDocument;
    return hostDoc.querySelector('dialog[open]') !== null;
  };

  const getCurrentActiveElement = (): Element | null => {
    const shadowActive = shadowRoot.activeElement;
    if (shadowActive) return shadowActive;
    const hostActive = shadowRoot.host.ownerDocument.activeElement;
    return hostActive && hostActive !== shadowRoot.host ? hostActive : null;
  };

  // 按钮点击与 Ctrl/Cmd+K 共享同一准入谓词（P1-04）
  const canOpenPaletteNow = (targetEl: Element | null = null, preBlocked = false): boolean => {
    if (!canUseCommandPalette || hasSubModal) return false;
    if (preBlocked || hasLiveComposition()) return false;
    if (hasOpenHostDialog()) return false;
    const activeEl = getCurrentActiveElement();
    if (isEditableElement(targetEl) || isEditableElement(activeEl)) return false;
    return true;
  };

  const capturePaletteButtonPreState = () => {
    const activeEl = getCurrentActiveElement();
    buttonPreBlockedRef.current = hasLiveComposition() || isEditableElement(activeEl);
  };

  const openPalette = (targetEl: Element | null = null, preBlocked = false) => {
    if (!canOpenPaletteNow(targetEl, preBlocked)) return;
    const active = shadowRoot.activeElement;
    paletteTriggerRef.current = active instanceof HTMLElement ? active : null;
    skipNextPaletteRestoreRef.current = false;
    setPaletteOpen(true);
  };

  const openConfirm = (action: Exclude<ConfirmAction, null>) => {
    const active = shadowRoot.activeElement;
    confirmTriggerRef.current = active instanceof HTMLElement ? active : null;
    setConfirmAction(action);
  };

  const handleConfirmHide = (token: HideConfirmationToken, rev: PreviewRevision) => {
    if (!normalActions) return;
    void normalActions.confirmHide({ confirmationToken: token, previewRevision: rev });
  };

  const handleToggleExclude = (rev: PreviewRevision, originalIndex: number) => {
    if (!normalActions) return;
    normalActions.toggleBatchExcludeIndex({ previewRevision: rev, originalIndex });
  };

  const handleCancelPreview = (rev: PreviewRevision) => {
    if (!normalActions) return;
    normalActions.cancelHidePreview(rev);
  };

  const handleClosePreviewOnly = () => {
    if (currentPreviewRev !== null) {
      setHiddenInFlightRev(currentPreviewRev);
    }
  };

  const handleConfirmUnhide = (token: UnhideToken, rev: PreviewRevision) => {
    if (!normalActions) return;
    void normalActions.confirmUnhide({ confirmationToken: token, previewRevision: rev });
  };

  const handleCancelUnhide = (rev: PreviewRevision) => {
    if (!normalActions) return;
    normalActions.cancelUnhidePreview(rev);
  };

  const handleCancelCleanup = (token: CleanupToken) => {
    if (!normalActions) return;
    normalActions.cancelCleanup(token);
  };

  const handleConfirmCleanup = async (token: CleanupToken, conflict?: 'overwrite' | 'skip') => {
    if (!normalActions) return;
    const res = await normalActions.confirmCleanup(token, conflict);
    if (res.ok && res.data.export) {
      setExportPayload(res.data.export);
    }
  };

  const closeTopmostLayer = () => {
    if (confirmAction !== null) {
      if (!confirmBusy) {
        setConfirmAction(null);
      }
      return;
    }
    if (paletteVisible) {
      setPaletteOpen(false);
      return;
    }
    if (cleanupModalVisible && activeCleanupPreview !== null) {
      if (state.mode === 'normal' && !state.cleaner.busy) {
        handleCancelCleanup(activeCleanupPreview.token);
      }
      return;
    }
    if (unhideModalVisible && currentUnhideRev !== null) {
      if (!isSubmissionInFlight) {
        handleCancelUnhide(currentUnhideRev);
      }
      return;
    }
    if (hideModalVisible && currentPreviewRev !== null) {
      if (isSubmissionInFlight) {
        handleClosePreviewOnly();
      } else {
        handleCancelPreview(currentPreviewRev);
      }
      return;
    }
    onClose();
  };

  // 向 shadowHost 注册活动层补焦、同根顶层护栏与兜底 Esc 处理
  useEffect(() => {
    if (!registerLayerHandlers) return;
    const focusDialog = (dialog: HTMLElement) => {
      const list = getFocusableElements(dialog);
      (list[0] ?? dialog.querySelector<HTMLElement>('.lb-dialog-title') ?? dialog).focus();
    };
    const getTopmostSubDialog = (): HTMLElement | null => {
      return (
        shadowRoot.querySelector<HTMLElement>('[role="alertdialog"]') ??
        shadowRoot.querySelector<HTMLElement>('.lb-dialog')
      );
    };
    registerLayerHandlers({
      focusActiveLayer: () => {
        const top = getTopmostSubDialog();
        if (top) {
          focusDialog(top);
          return;
        }
        restoreFocusWithinShadow(closeBtnRef.current);
      },
      enforceTopmostFocus: (target: Node | null) => {
        const top = getTopmostSubDialog();
        if (!top) return;
        if (target && (target === top || top.contains(target))) return;
        focusDialog(top);
      },
      handleExternalEscape: () => {
        closeTopmostLayer();
      },
    });
  });

  const handleConfirmDialog = async () => {
    if (!confirmAction || !normalActions || confirmBusy) return;
    setConfirmBusy(true);
    setGlobalNotice(null);

    try {
      if (confirmAction.kind === 'delete_font') {
        const res = await normalActions.deleteLocalFont(confirmAction.font.id);
        if (!res.ok) {
          setGlobalNotice({ tone: 'danger', text: formatError(res.error) });
        }
      } else if (confirmAction.kind === 'reset_prefs') {
        const beforeTrunc = state.mode === 'normal' ? state.fluidity.perf.truncation : null;
        const wasOwned = beforeTrunc?.phase === 'owned' || beforeTrunc?.reason === 'external';
        const res = await normalActions.resetOwnPreferences();
        const after = controller.getState();
        const released = after.mode === 'normal' && after.fluidity.perf.truncation.phase === 'released';
        if (!res.ok && res.error.code !== 'access_denied' &&
            !(released && (res.error.code === 'ownership_conflict' || res.error.code === 'restore_failed'))) {
          setGlobalNotice({ tone: 'danger', text: formatError(res.error) });
        } else if (after.mode === 'normal') {
          const prefPageOnly =
            (!res.ok && res.error.code === 'access_denied') ||
            after.fluidity.perf.persistenceStatus === 'save_rejected_page_only' ||
            (after.preferences.status === 'known_writable' && after.preferences.pageOnlyFallback);
          const prefPart = prefPageOnly
            ? '轻舟偏好已在本页重置（宿主保存被拒，刷新后不保留）'
            : '轻舟偏好已重置并请求酒馆保存，请刷新后核对。';

          if (!wasOwned && (res.ok || res.error.code === 'access_denied')) {
            setGlobalNotice({
              tone: prefPageOnly ? 'warn' : 'success',
              text: `${prefPart}；当前未托管宿主首屏设置，未删除本机字体或聊天记录。`,
            });
          } else {
            const afterTrunc = after.fluidity.perf.truncation;
            if (afterTrunc.phase === 'released' && !afterTrunc.reason) {
              setGlobalNotice({
                tone: prefPageOnly ? 'warn' : 'success',
                text: `${prefPart}；宿主首屏加载量已请求归还原值 ${beforeTrunc?.previous ?? '—'}（保存状态以宿主为准）。`,
              });
            } else if (
              afterTrunc.reason === 'external' ||
              afterTrunc.reason === 'owner_conflict' ||
              afterTrunc.reason === 'stale'
            ) {
              setGlobalNotice({
                tone: 'warn',
                text: `${prefPart}；检测到宿主首屏条数已被外部修改或归属漂移，已自动让权未覆写。`,
              });
            } else {
              const reasonText = afterTrunc.reason
                ? formatTruncationReason(afterTrunc.reason)
                : '未能确认归还';
              setGlobalNotice({
                tone: 'danger',
                text: `${prefPart}；首屏加载量原值归还失败（${reasonText}），请前往宿主原生设置核对。`,
              });
            }
          }
        }
      } else if (confirmAction.kind === 'clear_pins') {
        const res = await normalActions.clearChatPins(confirmAction.scope);
        if (res.ok) {
          setGlobalNotice({ tone: 'success', text: '已清空当前单聊全部固定保护记录。' });
        } else {
          setGlobalNotice({ tone: 'danger', text: formatError(res.error) });
        }
      } else if (confirmAction.kind === 'auto_step_auth') {
        const res = await normalActions.setChatArchive({
          scope: confirmAction.scope,
          mode: 'auto_step',
          keep: confirmAction.keep,
          threshold: confirmAction.threshold,
          authorized: true,
        });
        if (res.ok) {
          setGlobalNotice({
            tone: 'success',
            text: `已授权本聊开启自动藏楼（保留最近 ${confirmAction.keep} 条，跳过 #0 与已固定楼层）。`,
          });
        } else {
          setGlobalNotice({ tone: 'danger', text: formatError(res.error) });
        }
      } else if (confirmAction.kind === 'enter_safe_mode') {
        await normalActions.setPersistedSafeMode(true);
      }
    } finally {
      setConfirmBusy(false);
      setConfirmAction(null);
    }
  };

  const handleOverlayKeyDownCapture = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      heldSubmitKeyRef.current = true;
    }
  };

  const handleOverlayKeyDown = (e: KeyboardEvent) => {
    // 阻断全部按键向宿主 document/window 冒泡，防止触发 ST 快捷键（如 Ctrl+Enter 重新生成，P1-04）
    e.stopPropagation();

    // 组合输入态下保留输入法对 Esc/Enter 的默认处理，绝不关窗（P1-05）
    if (e.isComposing || e.keyCode === 229 || hasLiveComposition()) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      closeTopmostLayer();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
      const targetEl = e.target instanceof Element ? e.target : null;
      if (canOpenPaletteNow(targetEl, false)) {
        e.preventDefault();
        openPalette(targetEl, false);
        return;
      }
    }

    if (e.key === 'Tab' && !hasSubModal && shellRef.current) {
      const list = getFocusableElements(shellRef.current);
      if (list.length === 0) return;
      const first = list[0]!;
      const last = list[list.length - 1]!;
      const active = shadowRoot.activeElement as HTMLElement | null;
      const activeIdx = active ? list.indexOf(active) : -1;
      if (e.shiftKey && (activeIdx <= 0 || active === shellRef.current || active === null)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (activeIdx === -1 || activeIdx >= list.length - 1)) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const handleOverlayKeyUp = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === ' ' || e.key === 'Enter') {
      heldSubmitKeyRef.current = false;
      queueMicrotask(() => {
        if (!heldSubmitKeyRef.current) {
          blockedUntilKeyUpRef.current = false;
        }
      });
    }
  };

  const handleTabListKeyDown = (e: KeyboardEvent, currentIdx: number) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TABS.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      const targetTab = TABS[nextIdx]!;
      setActiveTab(targetTab.id);
      tabBtnRefs.current[targetTab.id]?.focus();
    }
  };

  const prefBanner = state.mode === 'normal' ? formatPreferenceBanner(state.preferences) : null;

  const confirmDialogConfig =
    confirmAction === null
      ? null
      : confirmAction.kind === 'delete_font'
        ? {
            title: '确认删除本地字体',
            description: confirmAction.boundInLayers
              ? `即将从当前账户的我的字体库中删除「${confirmAction.font.displayName}」。删除后生效排版会安全回退为默认字体；分区字体中已保存的原绑定会标为「缺失」，如需改用其他字体请重新选择。`
              : `即将从当前账户的我的字体库中删除「${confirmAction.font.displayName}」。若该字体正在生效，轻舟会自动撤销其页面注册并回退至跟随主题。`,
            note: '此操作仅删除当前浏览器本地字体记录，不可撤销；重新上传同名文件会生成新编号，需在分区中重新选择绑定。',
            confirmLabel: '确认删除',
            tone: 'danger' as const,
          }
        : confirmAction.kind === 'reset_prefs'
          ? state.mode === 'normal' && state.fluidity.perf.truncation.phase === 'owned'
            ? {
                title: '恢复轻舟默认设置',
                description: `将重置轻舟的流畅性能档位、纯文字减负、安心字体与外观偏好为默认值，并同时撤销宿主首屏加载量托管（当前托管值 ${state.fluidity.perf.truncation.applied ?? '—'}，拟归还宿主原值 ${state.fluidity.perf.truncation.previous ?? '—'}）。`,
                note: '仅在首屏条数仍归轻舟托管且未被外部修改时尝试归还原值；若已发生外部漂移则自动让权不覆写。不会删除本机字体文件或聊天记录，是否写入磁盘以酒馆实际保存为准。',
                confirmLabel: '确认重置',
                tone: 'primary' as const,
              }
            : {
                title: '恢复轻舟默认设置',
                description: '将重置轻舟的流畅性能档位、纯文字减负、安心字体与外观偏好为默认值。',
                note: '当前未托管宿主首屏加载量，不会改写 SillyTavern 宿主内容设置，也不会删除已上传的本机字体文件或聊天记录；是否写入磁盘以酒馆实际保存为准。',
                confirmLabel: '确认重置',
                tone: 'primary' as const,
              }
          : confirmAction.kind === 'clear_pins'
          ? {
              title: '确认清空本聊所有固定保护',
              description: `即将清除当前单聊的 ${confirmAction.pinCount} 条固定记录（当前命中保护 ${confirmAction.protectedCount} 个楼层）。`,
              note: '清空后这些楼层将不再自动跳过批量隐藏或自动藏楼，但不删除任何聊天记录。',
              confirmLabel: '确认清空固定',
              tone: 'danger' as const,
            }
          : confirmAction.kind === 'auto_step_auth'
            ? {
                title: '确认开启本聊自动藏楼',
                description: `授权后，当前单聊每当新 AI 回复渲染稳定且空闲时，轻舟将自动跳过 #0 与已固定楼层，保留最近 ${confirmAction.keep} 条，并通过 ST 原生 /hide 自动隐藏最早一段连续旧楼。`,
                note: '此授权仅对当前单聊生效，绝不继承到其他角色或聊天。如检测到冲突、切聊、结果未知或异常将立即停止本页自动藏楼；可随时切回手动提醒。',
                confirmLabel: '我已了解，授权开启',
                tone: 'primary' as const,
              }
            : {
                title: '切换为安全直通模式',
              description: '启用安全直通后，轻舟会立即停止本页所有业务观察器、历史纯文字减负与本地字体样式，并尝试向宿主请求保存直通标记。',
              note: '进入安全直通后，如需恢复正常模式，请在恢复界面退出直通并手动刷新页面核对。',
              confirmLabel: '立即进入安全直通',
              tone: 'danger' as const,
            };

  const overviewSessionKey =
    state.mode === 'normal'
      ? state.context.session.kind === 'none'
        ? 'none'
        : `${state.context.session.kind}:${state.context.session.loadEpoch}`
      : 'inactive';

  const trialActive = state.mode === 'normal' && Object.values(state.trials).some((trial) => trial.phase !== 'idle');
  useLayoutEffect(() => {
    if (globalNotice?.trialSession && (!trialActive || globalNotice.trialSession !== overviewSessionKey)) {
      setGlobalNotice(null);
    }
  }, [globalNotice, trialActive, overviewSessionKey]);

  return (
    <div
      ref={overlayRef}
      class="lb-overlay"
      data-mode={viewport.mode}
      data-narrow={viewport.narrow ? '1' : '0'}
      data-short={viewport.short ? '1' : '0'}
      role="presentation"
      onKeyDownCapture={handleOverlayKeyDownCapture}
      onKeyDown={handleOverlayKeyDown}
      onKeyUp={handleOverlayKeyUp}
      onKeyPress={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget && !hasSubModal) {
          onClose();
        }
      }}
    >
      <div
        ref={shellRef}
        class="lb-shell"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lb-panel-title"
        tabIndex={-1}
      >
        <header class="lb-header">
          <div class="lb-brand">
            <h1 id="lb-panel-title" class="lb-title">
              ⛵ {LIGHTBOAT_META.displayName}
            </h1>
            <span class="lb-ver lb-num">v{LIGHTBOAT_META.version}</span>
          </div>

          <div class="lb-header-actions">
            {normalActions ? (
              <>
                {canUseCommandPalette ? (
                  <button
                    type="button"
                    class="lb-btn lb-desktop-only"
                    title="打开快捷命令（面板内非输入态按 Ctrl/Cmd+K）"
                    onPointerDown={capturePaletteButtonPreState}
                    onMouseDown={capturePaletteButtonPreState}
                    onClick={() => {
                      const blocked = buttonPreBlockedRef.current;
                      buttonPreBlockedRef.current = false;
                      openPalette(null, blocked);
                    }}
                  >
                    ⌘ 命令
                  </button>
                ) : null}
                <button
                  type="button"
                  class="lb-btn"
                  title="切换为安全直通模式（立即停用全部优化功能）"
                  onClick={() => openConfirm({ kind: 'enter_safe_mode' })}
                >
                  {viewport.narrow ? '暂停' : '一键暂停'}
                </button>
                <button
                  type="button"
                  class="lb-btn"
                  title="恢复轻舟默认设置"
                  onClick={() => openConfirm({ kind: 'reset_prefs' })}
                >
                  {viewport.narrow ? '默认' : '恢复默认'}
                </button>
              </>
            ) : null}
            <button
              ref={closeBtnRef}
              type="button"
              class="lb-btn"
              data-variant="ghost"
              aria-label="关闭轻舟面板"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        {state.mode === 'normal' ? (
          <nav class="lb-tabs" role="tablist" aria-label="轻舟功能分类">
            {TABS.map((tab, idx) => (
              <button
                key={tab.id}
                ref={(el) => {
                  tabBtnRefs.current[tab.id] = el;
                }}
                type="button"
                role="tab"
                id={`lb-tab-${tab.id}`}
                tabIndex={activeTab === tab.id ? 0 : -1}
                aria-selected={activeTab === tab.id}
                aria-controls={`lb-panel-${tab.id}`}
                class="lb-tab"
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabListKeyDown(e, idx)}
              >
                {viewport.narrow ? tab.short : tab.full}
              </button>
            ))}
          </nav>
        ) : null}

        <main class="lb-body">
          {prefBanner ? (
            <div class="lb-banner" data-tone="warn" role="status">
              <span class="lb-banner-title">配置状态提示</span>
              <span>{prefBanner}</span>
            </div>
          ) : null}

          {globalNotice ? (
            <div class="lb-banner" data-tone={globalNotice.tone} role="status">
              {globalNotice.text}
            </div>
          ) : null}

          {state.mode !== 'normal' ? (
            <RecoveryView state={state} actions={controller.actions} />
          ) : normalActions ? (
            <div
              class="lb-tabpanel"
              role="tabpanel"
              id={`lb-panel-${activeTab}`}
              aria-labelledby={`lb-tab-${activeTab}`}
            >
              {activeTab === 'overview' ? (
                <OverviewTab
                  overview={state.overview}
                  profileStatus={state.profileStatus}
                  coexistence={state.coexistence}
                  trials={state.trials}
                  telemetry={state.telemetry}
                  instanceGeneration={state.instanceGeneration}
                  sessionKey={overviewSessionKey}
                  advancedOpen={overviewAdvancedOpen}
                  advancedFocusSeq={advancedFocusSeq}
                  onToggleAdvanced={setOverviewAdvancedOpen}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                  getActions={() =>
                    controller.mode === 'normal' && controller.actions.kind === 'business'
                      ? controller.actions
                      : null
                  }
                />
              ) : activeTab === 'fluidity' ? (
                <FluidityTab
                  state={state.fluidity}
                  coexistence={state.coexistence}
                  trials={state.trials}
                  instanceGeneration={state.instanceGeneration}
                  onNavigateOverview={() => setActiveTab('overview')}
                  getActions={() =>
                    controller.mode === 'normal' && controller.actions.kind === 'business'
                      ? controller.actions
                      : null
                  }
                />
              ) : activeTab === 'context' ? (
                <ContextTab
                  state={state.context}
                  coexistence={state.coexistence}
                  getActions={() =>
                    controller.mode === 'normal' && controller.actions.kind === 'business'
                      ? controller.actions
                      : null
                  }
                  onRequestClearPins={(info) => openConfirm({ kind: 'clear_pins', ...info })}
                  onRequestAutoStepAuth={(info) => openConfirm({ kind: 'auto_step_auth', ...info })}
                  onRecoverLostFocus={() => {
                    const doc = shadowRoot.host.ownerDocument;
                    const active = doc.activeElement;
                    const shadowActive = shadowRoot.activeElement;
                    const lostFocus =
                      !active ||
                      active === doc.body ||
                      active === doc.documentElement ||
                      (active === shadowRoot.host && (!shadowActive || !shadowActive.isConnected));
                    if (lostFocus && !hasSubModal) {
                      restoreFocusWithinShadow(closeBtnRef.current);
                    }
                  }}
                />
              ) : activeTab === 'typography' ? (
                <TypographyTab
                  state={state.typography}
                  profileStatus={state.profileStatus}
                  coexistence={state.coexistence}
                  instanceGeneration={state.instanceGeneration}
                  getActions={() =>
                    controller.mode === 'normal' && controller.actions.kind === 'business'
                      ? controller.actions
                      : null
                  }
                  onRequestDeleteFont={(font, boundInLayers) =>
                    openConfirm({ kind: 'delete_font', font, boundInLayers })
                  }
                />
              ) : (
                <CleanerTab
                  state={state.cleaner}
                  getActions={() =>
                    controller.mode === 'normal' && controller.actions.kind === 'business'
                      ? controller.actions
                      : null
                  }
                  exportPayload={exportPayload}
                  onClearExportPayload={() => setExportPayload(null)}
                />
              )}
            </div>
          ) : null}
        </main>

        <footer class="lb-footer">
          <span>不改酒馆文件 · 随时可一键暂停 · 请求记录默认关闭</span>
          <span class="lb-num">
            {viewport.mode === 'desktop' ? '桌面居中' : '紧凑全屏'} · {viewport.width}×{viewport.height}
          </span>
        </footer>
      </div>

      {paletteVisible ? (
        <CommandPaletteModal
          commands={(() => {
            const getActs = () =>
              controller.mode === 'normal' && controller.actions.kind === 'business'
                ? controller.actions
                : null;
            const runPreset = (preset: 'balanced' | 'aggressive' | 'conservative') => {
              const acts = getActs();
              if (!acts) return;
              void acts.setPerfPreset(preset).then((res) => {
                if (!res.ok) {
                  const trialBusy = res.error.code === 'busy' && trialActive;
                  setGlobalNotice({
                    tone: 'warn',
                    ...(trialBusy ? { trialSession: overviewSessionKey } : {}),
                    text:
                      trialBusy
                        ? '当前存在进行中的总览试用或未完成切换，请先在「总览」撤销或保留试用后再切长期档位。'
                        : formatError(res.error),
                  });
                }
              });
            };
            const list: PaletteCommand[] = [
              {
                id: 'tab-overview',
                group: '导航',
                title: '去总览与诊断页',
                hint: '查看页面现状、插件共存与可撤销试用',
                keywords: 'overview summary 总览 诊断 头像 共存',
                run: () => setActiveTab('overview'),
              },
              {
                id: 'tab-fluidity',
                group: '导航',
                title: '去流畅页',
                hint: '调整档位、旧卡片折叠、自动加载与防抢滚',
                keywords: 'fluidity perf 流畅 性能 档位',
                run: () => setActiveTab('fluidity'),
              },
              {
                id: 'tab-context',
                group: '导航',
                title: '去藏楼页',
                hint: '固定重要消息、自动藏楼与取消隐藏预览',
                keywords: 'context hide unhide pin 藏楼 隐藏 解藏 固定',
                run: () => setActiveTab('context'),
              },
              {
                id: 'tab-typography',
                group: '导航',
                title: '去阅读与字体页',
                hint: '分区字体、沉浸阅读预设与我的字体库',
                keywords: 'typography font reading 排版 字体 阅读',
                run: () => setActiveTab('typography'),
              },
              {
                id: 'tab-cleaner',
                group: '导航',
                title: '去存储清理与回收站',
                hint: '扫描存储、先备份再删与还原导出',
                keywords: 'cleaner storage vault 清理 体检 回收站 存储',
                run: () => setActiveTab('cleaner'),
              },
              {
                id: 'tab-advanced',
                group: '导航',
                title: '展开总览「高级诊断」',
                hint: '查看生成速度、提示词组成与请求记录（不自动开启抓取）',
                keywords: 'telemetry token ttft traffic 高级 诊断 透视 流量 速度',
                run: () => {
                  skipNextPaletteRestoreRef.current = true;
                  setActiveTab('overview');
                  setOverviewAdvancedOpen(true);
                  setAdvancedFocusSeq((n) => n + 1);
                },
              },
              {
                id: 'preset-balanced',
                group: '流畅档位',
                title: '切到「均衡」档位',
                hint: '开启生成不抢滚动与旧卡片折叠',
                keywords: 'balanced 均衡 流畅',
                run: () => runPreset('balanced'),
              },
              {
                id: 'preset-aggressive',
                group: '流畅档位',
                title: '切到「极速」档位',
                hint: '增加自动加载、协作暂停与长代码折叠',
                keywords: 'aggressive 极速 流畅',
                run: () => runPreset('aggressive'),
              },
              {
                id: 'preset-conservative',
                group: '流畅档位',
                title: '切到「保守」档位',
                hint: '关闭全部增强开关，按需手动开启',
                keywords: 'conservative 保守 流畅',
                run: () => runPreset('conservative'),
              },
              {
                id: 'reading-novel',
                group: '沉浸阅读',
                title: '应用阅读预设：网文沉浸',
                hint: '段距 1.2em · 首行缩进 2em · 宽 720px（需先开启阅读总开关）',
                keywords: 'novel 网文 沉浸 阅读',
                run: () => {
                  setActiveTab('typography');
                  const res = getActs()?.setReadingPreset('novel');
                  if (res && !res.ok) setGlobalNotice({ tone: 'warn', text: formatError(res.error) });
                },
              },
              {
                id: 'reading-default',
                group: '沉浸阅读',
                title: '恢复原版默认阅读',
                hint: '撤除沉浸阅读调整，恢复酒馆默认排布',
                keywords: 'default 原版 阅读 恢复',
                run: () => {
                  const res = getActs()?.setReadingPreset('default');
                  if (res && !res.ok) setGlobalNotice({ tone: 'warn', text: formatError(res.error) });
                },
              },
              {
                id: 'action-hide-preview',
                group: '安全流程',
                title: '预览隐藏旧消息',
                hint: '切至藏楼页并按当前保留条数打开预览确认',
                keywords: 'hide preview 批藏 预览 隐藏',
                run: () => {
                  setActiveTab('context');
                  const res = getActs()?.openBatchHidePreview();
                  if (res && !res.ok) setGlobalNotice({ tone: 'warn', text: formatError(res.error) });
                },
              },
              {
                id: 'action-safe-mode',
                group: '安全流程',
                title: '一键暂停轻舟全部功能',
                hint: '打开确认框以立即停止所有优化功能',
                keywords: 'safe mode 安全 直通 暂停 应急',
                run: () => openConfirm({ kind: 'enter_safe_mode' }),
              },
            ];
            return list;
          })()}
          onClose={() => setPaletteOpen(false)}
        />
      ) : null}

      {state.mode === 'normal' && hideModalVisible && currentPreviewRev !== null ? (
        <HidePreviewModal
          key={currentPreviewRev}
          preview={state.context.preview}
          submission={state.context.submission}
          isActivationBlockedByHeldKey={() => blockedUntilKeyUpRef.current}
          onToggleExclude={handleToggleExclude}
          onCancel={handleCancelPreview}
          onCloseOnly={handleClosePreviewOnly}
          onConfirm={handleConfirmHide}
        />
      ) : null}

      {state.mode === 'normal' && state.context.unhidePreview.status !== 'idle' ? (
        <UnhidePreviewModal
          key={state.context.unhidePreview.previewRevision}
          preview={state.context.unhidePreview}
          submission={state.context.submission}
          isActivationBlockedByHeldKey={() => blockedUntilKeyUpRef.current}
          onCancel={handleCancelUnhide}
          onConfirm={handleConfirmUnhide}
        />
      ) : null}

      {state.mode === 'normal' && cleanupModalVisible && activeCleanupPreview !== null ? (
        <CleanupConfirmModal
          key={activeCleanupPreview.kind}
          preview={activeCleanupPreview}
          busy={state.cleaner.busy}
          onCancel={handleCancelCleanup}
          onConfirm={(token, conflict) => void handleConfirmCleanup(token, conflict)}
        />
      ) : null}

      {confirmDialogConfig ? (
        <ConfirmDialog
          open
          title={confirmDialogConfig.title}
          description={confirmDialogConfig.description}
          note={confirmDialogConfig.note}
          confirmLabel={confirmDialogConfig.confirmLabel}
          tone={confirmDialogConfig.tone}
          busy={confirmBusy}
          onConfirm={handleConfirmDialog}
          onCancel={() => {
            if (!confirmBusy) {
              setConfirmAction(null);
            }
          }}
        />
      ) : null}
    </div>
  );
}
