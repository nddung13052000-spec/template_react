import { useEffect, useMemo, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DragDropProvider,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  type DragDropEventHandlers,
  useDroppable,
} from "@dnd-kit/react";
import { isSortableOperation, useSortable } from "@dnd-kit/react/sortable";
import { CollisionPriority } from "@dnd-kit/abstract";
import {
  FormProvider,
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import SearchLinks from "../components/SearchTabs/SearchLinks";
import styles from "./CustomizeMetricsPage.module.css";

type ViewKey = "personal" | "team";
type GroupKey = "collapse" | "expand";

type MetricItem = {
  id: string;
  label: string;
};

type SortableMetricField = MetricItem & {
  fieldKey: string;
};

type ViewMetrics = {
  collapseView: MetricItem[];
  expandView: MetricItem[];
};

type MetricsApiResponse = Partial<Record<ViewKey, ViewMetrics>> & {
  collapseView?: MetricItem[];
  expandView?: MetricItem[];
};

type MetricsFormValues = Record<ViewKey, Record<GroupKey, MetricItem[]>>;

const viewSections: { key: ViewKey; title: string }[] = [
  { key: "personal", title: "Personal" },
  { key: "team", title: "Team" },
];

const emptyMetricsFormValues: MetricsFormValues = {
  personal: { collapse: [], expand: [] },
  team: { collapse: [], expand: [] },
};

const groupSections: { key: GroupKey; title: string }[] = [
  { key: "collapse", title: "Collapse View" },
  { key: "expand", title: "Expand View" },
];

const fetchCustomizeMetrics = async (): Promise<MetricsApiResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    personal: {
      collapseView: [
        { id: "fyc", label: "FYC" },
        { id: "nsc", label: "NSC" },
        { id: "net-afyp", label: "Net AFYP" },
        { id: "h-p", label: "H&P" },
        { id: "net-case", label: "Net Case" },
        { id: "amm", label: "AMM" },
        { id: "persistency", label: "Persistency" },
      ],
      expandView: [
        { id: "hp-net-afyp", label: "H&P Net AFYP" },
        { id: "life-case", label: "Life Case" },
        { id: "health-case", label: "Health Case" },
      ],
    },
    team: {
      collapseView: [
        { id: "team-net-afyp", label: "Team Net AFYP" },
        { id: "team-active-agent", label: "Active Agent" },
        { id: "team-recruit", label: "Recruit" },
        { id: "team-net-case", label: "Team Net Case" },
      ],
      expandView: [
        { id: "team-fyc", label: "Team FYC" },
        { id: "team-activity", label: "Activity" },
        { id: "team-persistency", label: "Team Persistency" },
      ],
    },
  };
};

function SortableMetricItem({
  id,
  label,
  index,
  group,
}: {
  id: string;
  label: string;
  index: number;
  group: GroupKey;
}) {
  const { ref, handleRef, isDragging } = useSortable({
    id,
    index,
    group,
    type: "metric",
    accept: ["metric"],
  });

  const style = {
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <li ref={ref} style={style} className={styles.item}>
      <button
        ref={handleRef}
        className={styles.dragHandle}
        type="button"
        aria-label={`Drag ${label}`}
      >
        ⋮⋮
      </button>
      <span>{label}</span>
    </li>
  );
}

function DroppableGroup({
  id,
  title,
  items,
}: {
  id: GroupKey;
  title: string;
  items: SortableMetricField[];
}) {
  const { ref } = useDroppable({
    id,
    type: "group",
    accept: ["metric"],
    collisionPriority: CollisionPriority.Low,
  });

  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <ul ref={ref} className={styles.list}>
        {items.map((item, index) => (
          <SortableMetricItem
            key={item.fieldKey}
            id={item.id}
            label={item.label}
            index={index}
            group={id}
          />
        ))}
      </ul>
    </section>
  );
}

function MetricsDragArea({ activeView }: { activeView: ViewKey }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { control } = useFormContext<MetricsFormValues>();

  const collapseName = `${activeView}.collapse` as const;
  const expandName = `${activeView}.expand` as const;

  const collapseFieldArray = useFieldArray({
    control,
    name: collapseName,
    keyName: "fieldKey",
  });
  const expandFieldArray = useFieldArray({
    control,
    name: expandName,
    keyName: "fieldKey",
  });

  const activeViewFieldArrays = {
    collapse: collapseFieldArray,
    expand: expandFieldArray,
  };

  const activeViewMetricsByGroup = {
    collapse: collapseFieldArray.fields as SortableMetricField[],
    expand: expandFieldArray.fields as SortableMetricField[],
  };

  const activeViewMetrics = useMemo(
    () => [
      ...activeViewMetricsByGroup.collapse,
      ...activeViewMetricsByGroup.expand,
    ],
    [activeViewMetricsByGroup.collapse, activeViewMetricsByGroup.expand],
  );

  const draggingMetric = activeId
    ? (activeViewMetrics.find((metric) => metric.id === activeId) ?? null)
    : null;

  const handleDragStart: NonNullable<DragDropEventHandlers["onDragStart"]> = (
    event,
  ) => {
    const sourceId = event.operation.source?.id;

    if (sourceId == null) {
      return;
    }

    setActiveId(String(sourceId));
  };

  const handleDragOver: NonNullable<DragDropEventHandlers["onDragOver"]> = (
    event,
  ) => {
    if (!isSortableOperation(event.operation)) {
      return;
    }

    const source = event.operation.source;
    const target = event.operation.target;

    if (!source || !target) {
      return;
    }

    const sourceGroup = source.group as GroupKey;
    const targetGroup = target.group as GroupKey;
    const sourceIndex = source.index;

    if (typeof sourceIndex !== "number") {
      return;
    }

    const sourceFieldArray = activeViewFieldArrays[sourceGroup];
    const targetFieldArray = activeViewFieldArrays[targetGroup];

    if (sourceGroup === targetGroup) {
      if (typeof target.index !== "number" || sourceIndex === target.index) {
        return;
      }

      sourceFieldArray.move(sourceIndex, target.index);
      return;
    }

    const movingMetric = sourceFieldArray.fields[sourceIndex];

    if (!movingMetric) {
      return;
    }

    const insertIndex =
      typeof target.index === "number"
        ? target.index
        : targetFieldArray.fields.length;

    sourceFieldArray.remove(sourceIndex);
    targetFieldArray.insert(insertIndex, {
      id: movingMetric.id,
      label: movingMetric.label,
    });
  };

  const handleDragEnd: NonNullable<DragDropEventHandlers["onDragEnd"]> = () => {
    setActiveId(null);
  };

  return (
    <DragDropProvider
      sensors={[PointerSensor, KeyboardSensor]}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.content}>
        {groupSections.map(({ key, title }) => (
          <DroppableGroup
            key={key}
            id={key}
            title={title}
            items={activeViewMetricsByGroup[key]}
          />
        ))}
      </div>
      <DragOverlay>
        {draggingMetric ? (
          <li className={styles.item}>
            <button
              className={styles.dragHandle}
              type="button"
              aria-hidden="true"
              tabIndex={-1}
            >
              ⋮⋮
            </button>
            <span>{draggingMetric.label}</span>
          </li>
        ) : null}
      </DragOverlay>
    </DragDropProvider>
  );
}

const resolveMetricsByView = (
  data: MetricsApiResponse,
): Record<ViewKey, ViewMetrics> => {
  const fallback: ViewMetrics = {
    collapseView: data.collapseView ?? [],
    expandView: data.expandView ?? [],
  };

  return {
    personal: data.personal ?? fallback,
    team: data.team ?? fallback,
  };
};

const mapViewMetricsToFormValues = (
  metricsByView: Record<ViewKey, ViewMetrics>,
): MetricsFormValues => ({
  personal: {
    collapse: metricsByView.personal.collapseView,
    expand: metricsByView.personal.expandView,
  },
  team: {
    collapse: metricsByView.team.collapseView,
    expand: metricsByView.team.expandView,
  },
});

function CustomizeMetricsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const search = useRouterState({
    select: (state) => state.location.search,
  }) as Record<string, unknown>;
  const viewParam = typeof search.view === "string" ? search.view : null;
  const activeView: ViewKey = viewParam === "team" ? "team" : "personal";

  const form = useForm<MetricsFormValues>({
    defaultValues: emptyMetricsFormValues,
  });
  const { control, reset, formState } = form;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["customize-metrics"],
    queryFn: fetchCustomizeMetrics,
  });

  const metricsByView = useWatch({ control });

  const hasAtLeastOneMetric = useMemo(
    () =>
      viewSections.some(({ key }) => {
        const current = metricsByView?.[key];
        return (
          (current?.collapse?.length ?? 0) > 0 ||
          (current?.expand?.length ?? 0) > 0
        );
      }),
    [metricsByView],
  );

  useEffect(() => {
    if (!data) return;

    const resolvedMetrics = resolveMetricsByView(data);
    const formValues = mapViewMetricsToFormValues(resolvedMetrics);

    reset(formValues);
  }, [data, reset]);

  const handleSubmit = async () => {
    await queryClient.invalidateQueries({ queryKey: ["customize-metrics"] });
  };

  const handleBackClick = () => {
    if (formState.isDirty) {
      const shouldLeave = window.confirm(
        "Bạn có thay đổi chưa lưu. Bạn có muốn tiếp tục quay lại không?",
      );

      if (!shouldLeave) {
        return;
      }
    }

    navigate({ to: "/" });
  };

  return (
    <FormProvider {...form}>
      <main className={styles.page}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.backButton}
            onClick={handleBackClick}
          >
            ← Back
          </button>
          <h1 className={styles.title}>Customize Metrics</h1>
        </header>

        <SearchLinks
          className={styles.tabs}
          ariaLabel="Metric views"
          searchKey="view"
          activeValue={activeView}
          items={viewSections.map(({ key, title }) => ({
            value: key,
            label: title,
          }))}
        />

        {isLoading ? (
          <div className={styles.loading}>Loading metrics...</div>
        ) : isError ? (
          <div className={styles.loading}>Failed to load metrics.</div>
        ) : (
          <MetricsDragArea key={activeView} activeView={activeView} />
        )}

        <button
          type="button"
          className={styles.submitButton}
          onClick={handleSubmit}
          disabled={isLoading || !hasAtLeastOneMetric || !formState.isDirty}
        >
          Submit
        </button>
      </main>
    </FormProvider>
  );
}

export default CustomizeMetricsPage;
