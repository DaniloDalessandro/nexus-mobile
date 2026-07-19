import React from 'react';
import { render } from '@testing-library/react-native';
import { ProgressBar } from '@/components/ui/ProgressBar';

// Helper: get the outer View node that has accessibilityRole="progressbar"
function getProgressBarNode(tree: any): any {
  if (!tree) return null;
  if (tree.props?.accessibilityRole === 'progressbar') return tree;
  if (Array.isArray(tree.children)) {
    for (const child of tree.children) {
      const found = getProgressBarNode(child);
      if (found) return found;
    }
  }
  return null;
}

describe('ProgressBar', () => {
  it('tem accessibilityRole progressbar', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node).toBeTruthy();
    expect(node.props.accessibilityRole).toBe('progressbar');
  });

  it('exibe accessibilityValue correto para 50%', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 50 });
  });

  it('exibe accessibilityValue para 0%', async () => {
    const { toJSON } = await render(<ProgressBar progress={0} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 0 });
  });

  it('exibe accessibilityValue para 100%', async () => {
    const { toJSON } = await render(<ProgressBar progress={1} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 100 });
  });

  it('clampeia progresso abaixo de 0', async () => {
    const { toJSON } = await render(<ProgressBar progress={-0.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.now).toBe(0);
  });

  it('clampeia progresso acima de 1', async () => {
    const { toJSON } = await render(<ProgressBar progress={1.5} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.now).toBe(100);
  });

  it('renderiza sem quebrar', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.75} color="#6366f1" />);
    expect(toJSON()).toBeTruthy();
  });

  it('exibe accessibilityValue arredondado', async () => {
    const { toJSON } = await render(<ProgressBar progress={0.333} />);
    const node = getProgressBarNode(toJSON());
    expect(node.props.accessibilityValue.now).toBe(33);
  });
});
