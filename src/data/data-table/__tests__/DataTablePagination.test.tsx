/**
 * DataTablePagination — framework-agnostic pagination controls.
 *
 * The component must not depend on Next.js: navigation is expressed through
 * `onPageChange`, or through `buildHref` + an injected `LinkComponent`.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { DataTablePagination } from '../DataTablePagination';

describe('DataTablePagination', () => {
  it('renders buttons wired to onPageChange when no buildHref is given', async () => {
    const onPageChange = vi.fn();
    render(<DataTablePagination page={2} pageCount={5} onPageChange={onPageChange} />);

    expect(screen.getByText('Page 2 sur 5')).toBeInTheDocument();
    expect(screen.queryAllByRole('link')).toHaveLength(0);

    await userEvent.click(screen.getByRole('button', { name: 'Go to next page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Go to previous page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Go to first page' }));
    await userEvent.click(screen.getByRole('button', { name: 'Go to last page' }));

    expect(onPageChange.mock.calls.map(([p]) => p)).toEqual([3, 1, 1, 5]);
  });

  it('disables previous controls on the first page and next controls on the last page', () => {
    const { rerender } = render(<DataTablePagination page={1} pageCount={3} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Go to first page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Go to next page' })).toBeEnabled();

    rerender(<DataTablePagination page={3} pageCount={3} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Go to next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Go to last page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeEnabled();
  });

  it('disables everything when there is a single page', () => {
    render(<DataTablePagination page={1} pageCount={0} onPageChange={() => {}} />);
    expect(screen.getByText('Page 1 sur 1')).toBeInTheDocument();
    screen.getAllByRole('button').forEach((button) => expect(button).toBeDisabled());
  });

  it('renders plain anchors from buildHref by default', () => {
    render(
      <DataTablePagination
        page={2}
        pageCount={4}
        buildHref={(page) => `/dossiers?page=${page}`}
      />
    );

    expect(screen.getByRole('link', { name: 'Go to first page' })).toHaveAttribute('href', '/dossiers?page=1');
    expect(screen.getByRole('link', { name: 'Go to previous page' })).toHaveAttribute('href', '/dossiers?page=1');
    expect(screen.getByRole('link', { name: 'Go to next page' })).toHaveAttribute('href', '/dossiers?page=3');
    expect(screen.getByRole('link', { name: 'Go to last page' })).toHaveAttribute('href', '/dossiers?page=4');
  });

  it('marks unreachable links as disabled and unfocusable', () => {
    render(<DataTablePagination page={1} pageCount={2} buildHref={(page) => `?page=${page}`} />);

    const previous = screen.getByRole('link', { name: 'Go to previous page' });
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('tabindex', '-1');

    const next = screen.getByRole('link', { name: 'Go to next page' });
    expect(next).toHaveAttribute('aria-disabled', 'false');
    expect(next).not.toHaveAttribute('tabindex');
  });

  it('renders through an injected LinkComponent and still notifies onPageChange', async () => {
    const onPageChange = vi.fn();
    const FakeLink = ({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
      <a data-fake-link href={href} {...rest} onClick={(e) => { e.preventDefault(); rest.onClick?.(e); }}>
        {children}
      </a>
    );

    render(
      <DataTablePagination
        page={1}
        pageCount={3}
        buildHref={(page) => `?page=${page}`}
        LinkComponent={FakeLink}
        onPageChange={onPageChange}
      />
    );

    const next = screen.getByRole('link', { name: 'Go to next page' });
    expect(next).toHaveAttribute('data-fake-link');
    await userEvent.click(next);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('shows the page-size selector only when onPageSizeChange is provided', () => {
    const { rerender } = render(<DataTablePagination page={1} pageCount={1} onPageChange={() => {}} />);
    expect(screen.queryByText('Lignes par page')).not.toBeInTheDocument();

    rerender(
      <DataTablePagination page={1} pageCount={1} pageSize={25} onPageChange={() => {}} onPageSizeChange={() => {}} />
    );
    expect(screen.getByText('Lignes par page')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('25');
  });
});
