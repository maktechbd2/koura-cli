import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ServiceDetailsGallery from '../ServiceDetailsGallery';
import { POSTED_MEDIA_DEFAULT_IMAGE } from '../../../services/postedMediaStore';

describe('Service detail gallery', () => {
  it('keeps repeated photo slots and switches the main image', async () => {
    const user = userEvent.setup();
    render(
      <ServiceDetailsGallery
        image="/first.jpg"
        imageAlt="Service preview"
        images={['/first.jpg', '/first.jpg', '/second.jpg']}
      />,
    );
    expect(screen.getAllByRole('button', { name: /Show photo/ })).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Show photo 3' }));
    const gallery = screen.getByRole('region', { name: 'Service photos' });
    expect(within(gallery).getAllByRole('img')[0]).toHaveAttribute('src', '/second.jpg');
    expect(screen.getByRole('button', { name: 'Show photo 3' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
  it('retains the mock gallery and falls back if the main image cannot load', () => {
    render(<ServiceDetailsGallery image="/broken.jpg" imageAlt="Service preview" />);
    expect(screen.getAllByRole('button', { name: /Show photo/ })).toHaveLength(4);
    const image = screen.getAllByRole('img')[0];
    fireEvent.error(image);
    expect(image).toHaveAttribute('src', POSTED_MEDIA_DEFAULT_IMAGE);
  });
  it('loops with arrows and supports keyboard and touch navigation', async () => {
    const user = userEvent.setup();
    render(
      <ServiceDetailsGallery
        image="/first.jpg"
        imageAlt="Service preview"
        images={['/first.jpg', '/second.jpg']}
      />,
    );
    const gallery = screen.getByRole('region', { name: 'Service photos' });
    const second = screen.getByRole('button', { name: 'Show photo 2' });
    await user.click(screen.getByRole('button', { name: 'Previous photo' }));
    expect(second).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Next photo' }));
    expect(second).toHaveAttribute('aria-pressed', 'false');
    fireEvent.keyDown(gallery, { key: 'ArrowRight' });
    expect(second).toHaveAttribute('aria-pressed', 'true');
    const hero = within(gallery).getAllByRole('img')[0].parentElement;
    fireEvent.touchStart(hero, { changedTouches: [{ clientX: 200 }] });
    fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 100 }] });
    expect(second).toHaveAttribute('aria-pressed', 'false');
  });
});
