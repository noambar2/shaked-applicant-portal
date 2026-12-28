import { useEffect, useRef } from "react";
import { createApp, h, shallowReactive, type Component } from "vue";

/**
 * מציג קומפוננטת Vue בתוך המוקאפ (שכתוב ב-React).
 * שינוי ב-props מתעדכן בקומפוננטה בלי לטעון אותה מחדש.
 */
export function VueIsland<P extends Record<string, unknown>>({
  component,
  props,
  className,
}: {
  component: Component;
  props: P;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const state = useRef(shallowReactive({ ...props })).current;

  useEffect(() => {
    Object.assign(state, props);
  });

  useEffect(() => {
    const app = createApp({ render: () => h(component, { ...state }) });
    app.mount(host.current!);
    return () => app.unmount();
  }, [component, state]);

  return <div ref={host} className={className} />;
}
