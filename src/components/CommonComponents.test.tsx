/// <reference types="@testing-library/jest-dom" />
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ToolbarButton } from './Toolbar/ToolbarButton';
import { DisplayPageNumber } from './Toolbar/DisplayPageNumber';
import { ErrorViewer } from './ErrorViewer';
import { Container } from './Container';
import { PanViewer } from './PanViewer';

describe('Common Components', () => {
  describe('ToolbarButton', () => {
    it('renders with icon and handles click', () => {
      const handleClick = jest.fn();
      render(<ToolbarButton icon={<span data-testid="icon" />} onClick={handleClick} />);
      
      const button = screen.getByRole('button');
      expect(screen.getByTestId('icon')).toBeInTheDocument();
      button.click();
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('DisplayPageNumber', () => {
    it('renders correct page format', () => {
      render(<DisplayPageNumber page={2} totalPages={10} onPageChange={() => {}} />);
      expect(screen.getByDisplayValue('2')).toBeInTheDocument();
      expect(screen.getByText('/ 10')).toBeInTheDocument();
    });
  });

  describe('ErrorViewer', () => {
    it('renders error message', () => {
      render(<ErrorViewer message="Test error message" />);
      expect(screen.getByText('Test error message')).toBeInTheDocument();
    });
  });

  describe('Container', () => {
    it('renders children correctly', () => {
      render(
        <Container>
          <div data-testid="child">Child Content</div>
        </Container>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
  });

  describe('PanViewer', () => {
    it('does not duplicate pan updates when pointer and mouse events both fire', () => {
      const onPan = jest.fn();
      render(
        <PanViewer zoom={1} dx={0} dy={0} onPan={onPan}>
          <div>Content</div>
        </PanViewer>
      );
      const panViewer = screen.getByTestId('pan-viewer');
      const dispatchPointer = (type: string, props: Record<string, unknown>) => {
        const event = new Event(type, { bubbles: true, cancelable: true });
        Object.assign(event, props);
        fireEvent(panViewer, event);
      };

      dispatchPointer('pointerdown', { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
      fireEvent.mouseDown(panViewer, { button: 0, clientX: 0, clientY: 0 });
      dispatchPointer('pointermove', { pointerId: 1, clientX: 15, clientY: 20 });
      fireEvent.mouseMove(panViewer, { clientX: 15, clientY: 20 });
      dispatchPointer('pointerup', { pointerId: 1 });
      fireEvent.mouseUp(panViewer);

      expect(onPan).toHaveBeenCalledTimes(1);
      expect(onPan).toHaveBeenCalledWith(15, 20);
    });
  });
});
