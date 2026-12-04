import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { InlineEditField } from './InlineEditField'

// 部品単体のテスト。検証ルールと保存処理は、テスト用の簡単なものを渡す
const schema = z.string().min(3, '3文字以上で入力してください')

function renderField(props: Partial<ComponentProps<typeof InlineEditField>> = {}) {
  const onSave = vi.fn<(value: string) => Promise<unknown>>().mockResolvedValue(undefined)
  render(
    <InlineEditField
      value="初期値です"
      schema={schema}
      onSave={onSave}
      isSaving={false}
      saveFailed={false}
      renderInput={(inputProps) => <input {...inputProps} aria-label="項目" />}
      {...props}
    />,
  )
  return { onSave: (props.onSave as typeof onSave | undefined) ?? onSave }
}

describe('InlineEditField', () => {
  it('表示中は読み取り専用で、Edit を押すと編集でき、入力欄にフォーカスが移る', async () => {
    const user = userEvent.setup()
    renderField()
    const input = screen.getByRole('textbox', { name: '項目' })
    expect(input).toHaveAttribute('readonly')

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(input).not.toHaveAttribute('readonly')
    expect(input).toHaveFocus()
  })

  it('入力が検証ルールを満たさないときは、メッセージを表示し、保存できない', async () => {
    const user = userEvent.setup()
    const { onSave } = renderField()
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const input = screen.getByRole('textbox', { name: '項目' })

    await user.clear(input)
    await user.type(input, 'ab')

    expect(input).toHaveAccessibleDescription('3文字以上で入力してください')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('Save を押すと入力値で保存し、成功したら表示に戻る', async () => {
    const user = userEvent.setup()
    const { onSave } = renderField()
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await user.type(screen.getByRole('textbox', { name: '項目' }), '追記')

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSave).toHaveBeenCalledWith('初期値です追記')
    expect(await screen.findByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: '項目' })).toHaveAttribute('readonly')
  })

  it('変更していなければ、保存処理を呼ばずに表示に戻る', async () => {
    const user = userEvent.setup()
    const { onSave } = renderField()
    await user.click(screen.getByRole('button', { name: 'Edit' }))

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
  })

  it('Cancel を押すと、入力内容を破棄して元の値に戻る', async () => {
    const user = userEvent.setup()
    const { onSave } = renderField()
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const input = screen.getByRole('textbox', { name: '項目' })
    await user.type(input, '追記')

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(input).toHaveValue('初期値です')
    expect(input).toHaveAttribute('readonly')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('保存処理が失敗したら、入力内容を残したまま編集を続ける', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn<(value: string) => Promise<unknown>>().mockRejectedValue(new Error())
    renderField({ onSave })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const input = screen.getByRole('textbox', { name: '項目' })
    await user.type(input, '追記')

    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSave).toHaveBeenCalled()
    expect(input).toHaveValue('初期値です追記')
    expect(input).not.toHaveAttribute('readonly')
  })

  it('saveFailed のときは、編集中に保存失敗のメッセージを表示する', async () => {
    const user = userEvent.setup()
    renderField({ saveFailed: true })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした')
  })

  it('保存中は Cancel と Save を押せない', async () => {
    const user = userEvent.setup()
    renderField({ isSaving: true })

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })
})
