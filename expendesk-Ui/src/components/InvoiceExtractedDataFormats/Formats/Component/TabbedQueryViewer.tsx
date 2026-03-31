import React, { useEffect, useState } from "react";
import { Box, Tabs, Tab, Paper } from "@mui/material";
import QueryViewer from "../../../QueryViewer/QueryViewer";
import { QueryItem } from "../../../../pages/Dashboard/components/QueryViewer";
import { useTranslation } from "react-i18next";

interface TabbedQueryViewerProps {
  queries?: QueryItem[];
  queriesPrev?: QueryItem[];
  tripName?: string;
  answer?: string;
  onAnswerChange?: (val: string) => void;
  isQueryFetchComplete?: boolean;
  onSend?: () => void;
  fromSubmitter?: boolean;
  readOnly?: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`query-tabpanel-${index}`}
      aria-labelledby={`query-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `query-tab-${index}`,
    'aria-controls': `query-tabpanel-${index}`,
  };
}

const TabbedQueryViewer: React.FC<TabbedQueryViewerProps> = ({
  queries = [],
  queriesPrev = [],
  tripName = "",
  answer = "",
  onAnswerChange = () => { },
  isQueryFetchComplete,
  onSend,
  fromSubmitter,
  readOnly
}) => {
  const STORAGE_KEY = 'tabbedQueryViewer_activeTab';
  const { t } = useTranslation()
  const [value, setValue] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, value.toString());

  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, value.toString());
      const event = new CustomEvent('localStorageChange', {
        detail: { key: STORAGE_KEY, value }
      });
      globalThis.dispatchEvent(event);
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }, [value, STORAGE_KEY]);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
console.log("queries**", queries)
console.log("queriesPrev", queriesPrev)
  // Don't render if neither queries nor queriesPrev have data
  if (queries.length === 0 && queriesPrev.length === 0) {
    return null;
  }

  // If only one type of queries exists, render without tabs
  if (queries.length > 0 && queriesPrev.length === 0) {
    localStorage.setItem('firstTimeQueries', 'true');

    // Dispatch the custom event
    const event = new CustomEvent('localStorageChange', {
      detail: { key: 'firstTimeQueries', value: 'true' }
    });
    globalThis.dispatchEvent(event);

    return (
      <QueryViewer
        queries={queries}
        tripName={tripName}
        answer={answer}
        onAnswerChange={onAnswerChange}
        isQueryFetchComplete={isQueryFetchComplete}
        onSend={onSend}
        fromSubmitter={fromSubmitter}
        isPreviousQueries={false} // Current queries
        readOnly={readOnly}
      />
    );
  } else {
    localStorage.setItem('firstTimeQueries', 'false');

    // Dispatch the custom event
    const event = new CustomEvent('localStorageChange', {
      detail: { key: 'firstTimeQueries', value: 'false' }
    });
    globalThis.dispatchEvent(event);
  }

  if (queries.length === 0 && queriesPrev.length > 0) {
    return (
      <QueryViewer
        queries={queriesPrev}
        tripName={tripName}
        answer={answer}
        onAnswerChange={onAnswerChange}
        isQueryFetchComplete={isQueryFetchComplete}
        onSend={onSend}
        fromSubmitter={fromSubmitter}
        isPreviousQueries={true} // Previous queries
        readOnly={readOnly}
      />
    );
  }

  return (
    <Paper elevation={1} sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="query tabs"
          variant="fullWidth"
        >
          <Tab
            label={`${t("VoucherQuerDialog.CurrentQueries")} (${queries.length})`}
            {...a11yProps(0)}
          />
          <Tab
            label={`${t("VoucherQuerDialog.PreviousQueries")} (${queriesPrev.length})`}
            {...a11yProps(1)}
          />
        </Tabs>
      </Box>

      <TabPanel value={value} index={0}>
        <QueryViewer
          queries={queries}
          tripName={tripName}
          answer={answer}
          onAnswerChange={onAnswerChange}
          isQueryFetchComplete={isQueryFetchComplete}
          onSend={onSend}
          fromSubmitter={fromSubmitter}
          isPreviousQueries={false} // Current queries
          readOnly={readOnly}
        />
      </TabPanel>

      <TabPanel value={value} index={1}>
        <QueryViewer
          queries={queriesPrev}
          tripName={tripName}
          answer={answer}
          onAnswerChange={onAnswerChange}
          isQueryFetchComplete={true}
          onSend={onSend}
          fromSubmitter={fromSubmitter}
          isPreviousQueries={true} // Previous queries
          readOnly={readOnly}
        />
      </TabPanel>
    </Paper>
  );
};

export default TabbedQueryViewer;