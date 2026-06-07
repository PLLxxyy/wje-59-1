import { useState } from 'react'
import { useOSStore } from '@/store/useOSStore'
import type { RecycleBinItem } from '@/types/os'

interface RecycleBinProps {
  windowId: string
}

export default function RecycleBin({ windowId }: RecycleBinProps) {
  const { recycleBin, restoreFromTrash, deletePermanently, emptyTrash } = useOSStore()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleEmptyRecycleBin = () => {
    setShowEmptyConfirm(true)
  }

  const confirmEmpty = () => {
    emptyTrash()
    setSelectedId(null)
    setShowEmptyConfirm(false)
  }

  const cancelEmpty = () => {
    setShowEmptyConfirm(false)
  }

  const handleRestore = (item: RecycleBinItem) => {
    restoreFromTrash(item.id)
    setSelectedId(null)
  }

  const handleDelete = (item: RecycleBinItem) => {
    setSelectedId(item.id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = () => {
    if (selectedId) {
      deletePermanently(selectedId)
      setSelectedId(null)
    }
    setShowDeleteConfirm(false)
  }

  const cancelDelete = () => {
    setShowDeleteConfirm(false)
  }

  const getOriginalPathDisplay = (originalPath: string[]): string => {
    if (originalPath.length === 0) return '我的电脑'
    return `我的电脑 ▸ ${originalPath.join(' ▸ ')}`
  }

  return (
    <div className="flex flex-col h-full bg-[var(--os-windowBg)]">
      <div className="bg-[var(--os-menuBg)] px-1 py-0.5 border-b border-[var(--os-buttonShadow)] flex gap-4 text-xs">
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">文件(F)</span>
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">编辑(E)</span>
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">查看(V)</span>
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">收藏(A)</span>
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">工具(T)</span>
        <span className="cursor-pointer hover:bg-[var(--os-menuHighlight)] hover:text-[var(--os-selectedText)] px-2 py-0.5">帮助(H)</span>
      </div>

      <div className="os-inset bg-[var(--os-buttonFace)] p-1 flex items-center gap-1 flex-wrap">
        <button className="os-button text-xs" onClick={handleEmptyRecycleBin} disabled={recycleBin.length === 0}>
          🗑️ 清空回收站
        </button>
        <button
          className="os-button text-xs"
          onClick={() => selectedId && handleRestore(recycleBin.find(i => i.id === selectedId)!)}
          disabled={!selectedId}
        >
          ↩️ 还原
        </button>
        <button
          className="os-button text-xs"
          onClick={() => selectedId && handleDelete(recycleBin.find(i => i.id === selectedId)!)}
          disabled={!selectedId}
        >
          ✖️ 删除
        </button>
      </div>

      <div className="os-inset bg-white px-2 py-1 flex items-center gap-1 text-xs">
        <span className="text-[var(--os-buttonShadow)]">地址</span>
        <span className="os-raised flex-1 px-2 py-0.5 bg-white">
          🗑️ 回收站
        </span>
      </div>

      <div className="flex-1 overflow-auto p-2 bg-white relative">
        {recycleBin.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[var(--os-buttonShadow)]">
            <span className="text-6xl mb-4 opacity-50">🗑️</span>
            <p className="text-sm">回收站为空</p>
            <p className="text-xs mt-1">您删除的文件和文件夹将显示在这里</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {recycleBin.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col items-center p-1 cursor-pointer rounded text-center ${
                  selectedId === item.id ? 'os-desktop-icon-selected' : 'hover:bg-blue-50'
                }`}
                onClick={() => setSelectedId(item.id)}
                onDoubleClick={() => handleRestore(item)}
                title={`原位置：${getOriginalPathDisplay(item.originalPath)}`}
              >
                <span className="text-3xl mb-1">{item.icon}</span>
                <span className="text-xs break-all leading-tight">{item.name}</span>
              </div>
            ))}
          </div>
        )}

        {showEmptyConfirm && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="os-raised-2 bg-[var(--os-windowBg)] p-3 w-72">
              <div className="os-window-title-active px-2 py-1 -m-3 mb-3 font-bold text-xs">
                确认删除
              </div>
              <div className="flex gap-3 mb-4">
                <span className="text-3xl">⚠️</span>
                <div className="flex-1">
                  <p className="text-xs mb-2">确定要删除回收站中的所有项目吗？</p>
                  <p className="text-xs text-[var(--os-buttonShadow)]">此操作无法撤销。</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button className="os-button text-xs" onClick={confirmEmpty}>
                  是(Y)
                </button>
                <button className="os-button text-xs" onClick={cancelEmpty}>
                  否(N)
                </button>
              </div>
            </div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <div className="os-raised-2 bg-[var(--os-windowBg)] p-3 w-72">
              <div className="os-window-title-active px-2 py-1 -m-3 mb-3 font-bold text-xs">
                确认删除
              </div>
              <div className="flex gap-3 mb-4">
                <span className="text-3xl">⚠️</span>
                <div className="flex-1">
                  <p className="text-xs mb-2">确定要永久删除选中的项目吗？</p>
                  <p className="text-xs text-[var(--os-buttonShadow)]">
                    文件：{recycleBin.find(i => i.id === selectedId)?.name}
                  </p>
                  <p className="text-xs text-[var(--os-buttonShadow)]">此操作无法撤销。</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button className="os-button text-xs" onClick={confirmDelete}>
                  是(Y)
                </button>
                <button className="os-button text-xs" onClick={cancelDelete}>
                  否(N)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="os-inset bg-[var(--os-buttonFace)] px-2 py-1 flex gap-8 text-xs text-[var(--os-buttonText)]">
        <span>{recycleBin.length} 个对象</span>
        {selectedId && (
          <span>
            选定：{recycleBin.find(i => i.id === selectedId)?.name}
          </span>
        )}
      </div>
    </div>
  )
}
