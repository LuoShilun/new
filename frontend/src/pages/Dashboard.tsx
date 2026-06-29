import { useEffect } from 'react';
import { Card, Col, Row, Spin, Statistic } from 'antd';
import { useDashboardStore } from '../store/dashboardStore';
import ReactEChartsCore from 'echarts-for-react';

const Dashboard = () => {
  const { stats, charts, loading, fetchStats, fetchCharts } = useDashboardStore();

  useEffect(() => {
    fetchStats();
    fetchCharts();
  }, []);

  const barOption = charts
    ? {
        title: { text: '各负责人工单数量分布', left: 'center' },
        tooltip: { trigger: 'axis' as const },
        xAxis: {
          type: 'category' as const,
          data: charts.assignee_distribution.map((d) => d.name),
          axisLabel: { rotate: 15 },
        },
        yAxis: { type: 'value' as const, minInterval: 1 },
        series: [
          {
            type: 'bar',
            data: charts.assignee_distribution.map((d) => d.count),
            itemStyle: { color: '#1677ff' },
          },
        ],
      }
    : {};

  const lineOption = charts
    ? {
        title: { text: '近7天工单创建趋势', left: 'center' },
        tooltip: { trigger: 'axis' as const },
        xAxis: {
          type: 'category' as const,
          data: charts.daily_trend.map((d) => d.date),
        },
        yAxis: { type: 'value' as const, minInterval: 1 },
        series: [
          {
            type: 'line',
            data: charts.daily_trend.map((d) => d.count),
            smooth: true,
            areaStyle: { opacity: 0.3 },
            itemStyle: { color: '#1677ff' },
          },
        ],
      }
    : {};

  if (loading && !stats) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  return (
    <div style={{ padding: 24 }}>
      <h2 style={{ marginBottom: 16 }}>数据看板</h2>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="总工单数" value={stats?.total_tickets || 0} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="待处理" value={stats?.pending_tickets || 0} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="已逾期" value={stats?.overdue_tickets || 0} valueStyle={{ color: '#ff4d4f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="完成率" value={stats?.completion_rate || 0} suffix="%" />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card>
            <ReactEChartsCore option={barOption} style={{ height: 350 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card>
            <ReactEChartsCore option={lineOption} style={{ height: 350 }} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
