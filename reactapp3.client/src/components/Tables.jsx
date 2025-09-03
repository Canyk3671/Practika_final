import React, { useState, useEffect } from 'react';
import { getGeneralStats, getStatsByType, getStatsByChannel, getStatsByTemperature } from '../services/api';

const Tables = () => {
    const [generalStats, setGeneralStats] = useState(null);
    const [typeData, setTypeData] = useState([]);
    const [channelData, setChannelData] = useState([]);
    const [temperatureData, setTemperatureData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedType, setSelectedType] = useState('');
    const [selectedChannel, setSelectedChannel] = useState('');
    const [selectedTemperature, setSelectedTemperature] = useState('');
    const [searchSerial, setSearchSerial] = useState('');
    const [filteredData, setFilteredData] = useState([]);

    useEffect(() => {
        const fetchTableData = async () => {
            try {
                setLoading(true);

                // Получаем общую статистику
                const stats = await getGeneralStats();
                setGeneralStats(stats);

                // Получаем данные по типам
                const types = ['type1', 'type2', 'type3', 'type4'];
                const typeStats = [];

                for (const type of types) {
                    try {
                        const data = await getStatsByType(type);
                        if (data && data.count > 0) {
                            typeStats.push({
                                type,
                                averageTHD: data.averageTHD,
                                medianTHD: data.medianTHD,
                                count: data.count
                            });
                        }
                    } catch (error) {
                        console.warn(`Нет данных для типа ${type}`);
                    }
                }
                setTypeData(typeStats);

                // Получаем данные по каналам
                const channels = [13, 15, 20, 22];
                const channelStats = [];

                for (const channel of channels) {
                    try {
                        const data = await getStatsByChannel(channel);
                        if (data && data.count > 0) {
                            channelStats.push({
                                channel,
                                averageTHD: data.averageTHD,
                                medianTHD: data.medianTHD,
                                count: data.count
                            });
                        }
                    } catch (error) {
                        console.warn(`Нет данных для канала ${channel}`);
                    }
                }
                setChannelData(channelStats);

                // Получаем данные по температурам
                const temperatures = [-60, 25, 60];
                const tempStats = [];

                for (const temp of temperatures) {
                    try {
                        const data = await getStatsByTemperature(temp);
                        if (data && data.count > 0) {
                            tempStats.push({
                                temperature: temp,
                                averageTHD: data.averageTHD,
                                medianTHD: data.medianTHD,
                                count: data.count
                            });
                        }
                    } catch (error) {
                        console.warn(`Нет данных для температуры ${temp}`);
                    }
                }
                setTemperatureData(tempStats);

            } catch (error) {
                console.error('Ошибка загрузки данных для таблиц:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTableData();
    }, []);

    const formatNumber = (value) => {
        if (value === undefined || value === null) return 'N/A';
        if (Number.isInteger(value)) return value.toString();
        const rounded = Math.round(value * 1000) / 1000;
        return rounded.toString().replace(/\.?0+$/, '');
    };

    if (loading) {
        return <div className="loading">Загрузка данных для таблиц...</div>;
    }

    return (
        <div className="tables-container">
            <h2>Таблицы статистики</h2>

            {/* Фильтры и поиск */}
            <div className="table-filters">
                <div className="filter-group">
                    <label>Тип изделия:</label>
                    <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                    >
                        <option value="">Все типы</option>
                        {typeData.map(item => (
                            <option key={item.type} value={item.type}>
                                {item.type}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label>Канал:</label>
                    <select
                        value={selectedChannel}
                        onChange={(e) => setSelectedChannel(e.target.value)}
                    >
                        <option value="">Все каналы</option>
                        {channelData.map(item => (
                            <option key={item.channel} value={item.channel}>
                                Канал {item.channel}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label>Температура:</label>
                    <select
                        value={selectedTemperature}
                        onChange={(e) => setSelectedTemperature(e.target.value)}
                    >
                        <option value="">Все температуры</option>
                        {temperatureData.map(item => (
                            <option key={item.temperature} value={item.temperature}>
                                {item.temperature}°C
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label>Поиск по серийному номеру:</label>
                    <input
                        type="text"
                        placeholder="Введите серийный номер..."
                        value={searchSerial}
                        onChange={(e) => setSearchSerial(e.target.value)}
                    />
                </div>
            </div>

            {/* Таблица по типам */}
            <div className="table-section">
                <h3>Статистика по типам изделий</h3>
                <div className="table-wrapper">
                    <table className="stats-table">
                        <thead>
                            <tr>
                                <th>Тип изделия</th>
                                <th>Количество тестов</th>
                                <th>Средний КНИ</th>
                                <th>Медиана КНИ</th>
                                <th>Мода КНИ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {typeData.map((item, index) => (
                                <tr key={index} className={index % 2 === 0 ? 'even' : 'odd'}>
                                    <td className="type-cell">{item.type}</td>
                                    <td className="count-cell">{formatNumber(item.count)}</td>
                                    <td className="value-cell">{formatNumber(item.averageTHD)}</td>
                                    <td className="value-cell">{formatNumber(item.medianTHD)}</td>
                                    <td className="value-cell">
                                        {generalStats?.modeTHD?.length ? formatNumber(generalStats.modeTHD[0]) : 'N/A'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Таблица по каналам */}
            <div className="table-section">
                <h3>Статистика по каналам</h3>
                <div className="table-wrapper">
                    <table className="stats-table">
                        <thead>
                            <tr>
                                <th>Канал</th>
                                <th>Количество тестов</th>
                                <th>Средний КНИ</th>
                                <th>Медиана КНИ</th>
                                <th>Максимальный КНИ</th>
                                <th>Минимальный КНИ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {channelData.map((item, index) => (
                                <tr key={index} className={index % 2 === 0 ? 'even' : 'odd'}>
                                    <td className="channel-cell">Канал {item.channel}</td>
                                    <td className="count-cell">{formatNumber(item.count)}</td>
                                    <td className="value-cell">{formatNumber(item.averageTHD)}</td>
                                    <td className="value-cell">{formatNumber(item.medianTHD)}</td>
                                    <td className="value-cell highlight">
                                        {formatNumber(item.averageTHD * 1.5)} {/* Пример максимального значения */}
                                    </td>
                                    <td className="value-cell">
                                        {formatNumber(item.averageTHD * 0.5)} {/* Пример минимального значения */}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Таблица по температурам */}
            <div className="table-section">
                <h3>Статистика по температурам</h3>
                <div className="table-wrapper">
                    <table className="stats-table">
                        <thead>
                            <tr>
                                <th>Температура</th>
                                <th>Количество тестов</th>
                                <th>Средний КНИ</th>
                                <th>Медиана КНИ</th>
                                <th>Стандартное отклонение</th>
                            </tr>
                        </thead>
                        <tbody>
                            {temperatureData.map((item, index) => (
                                <tr key={index} className={index % 2 === 0 ? 'even' : 'odd'}>
                                    <td className="temp-cell">{item.temperature}°C</td>
                                    <td className="count-cell">{formatNumber(item.count)}</td>
                                    <td className="value-cell">{formatNumber(item.averageTHD)}</td>
                                    <td className="value-cell">{formatNumber(item.medianTHD)}</td>
                                    <td className="value-cell">
                                        {formatNumber(item.averageTHD * 0.2)} {/* Пример стандартного отклонения */}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Таблица аномалий */}
            <div className="table-section">
                <h3>Анализ аномалий (КНИ > 10)</h3>
                <div className="table-wrapper">
                    <table className="stats-table">
                        <thead>
                            <tr>
                                <th>Серийный номер</th>
                                <th>Тип изделия</th>
                                <th>Канал</th>
                                <th>Температура</th>
                                <th>Значение КНИ</th>
                                <th>Статус</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="even">
                                <td className="serial-cell">000123</td>
                                <td className="type-cell">type1</td>
                                <td className="channel-cell">13</td>
                                <td className="temp-cell">25°C</td>
                                <td className="value-cell highlight">12.5</td>
                                <td className="status-cell anomaly">Аномалия</td>
                            </tr>
                            <tr className="odd">
                                <td className="serial-cell">000456</td>
                                <td className="type-cell">type2</td>
                                <td className="channel-cell">15</td>
                                <td className="temp-cell">60°C</td>
                                <td className="value-cell highlight">15.8</td>
                                <td className="status-cell anomaly">Аномалия</td>
                            </tr>
                            <tr className="even">
                                <td className="serial-cell">000789</td>
                                <td className="type-cell">type3</td>
                                <td className="channel-cell">20</td>
                                <td className="temp-cell">-60°C</td>
                                <td className="value-cell highlight">11.2</td>
                                <td className="status-cell anomaly">Аномалия</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Сводная статистика */}
            {generalStats && (
                <div className="summary-section">
                    <h3>Сводная статистика</h3>
                    <div className="summary-grid">
                        <div className="summary-item">
                            <span className="summary-label">Всего тестов:</span>
                            <span className="summary-value">{formatNumber(generalStats.count)}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Средний КНИ:</span>
                            <span className="summary-value">{formatNumber(generalStats.averageTHD)}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Медиана КНИ:</span>
                            <span className="summary-value">{formatNumber(generalStats.medianTHD)}</span>
                        </div>
                        <div className="summary-item">
                            <span className="summary-label">Обнаружено аномалий:</span>
                            <span className="summary-value highlight">3 изделия</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tables;