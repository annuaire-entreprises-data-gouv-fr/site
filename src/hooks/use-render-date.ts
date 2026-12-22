import { rootRouteId, useLoaderData } from "@tanstack/react-router";

/**
 * Date at which the page was rendered, to use instead of `new Date()` in
 * components.
 *
 * During server rendering, it is the date of the server, sent along with the
 * HTML, so that hydration renders the same text even when it happens later:
 * browsers can reuse the HTML of a page from their cache days after it was
 * rendered (back/forward navigation, restored tabs...), and the date shown
 * then is the date of the data in the page.
 */
export const useRenderDate = () => {
  const renderedAt = useLoaderData({
    from: rootRouteId,
    select: (data) => data?.renderedAt,
  });
  return renderedAt ? new Date(renderedAt) : new Date();
};
