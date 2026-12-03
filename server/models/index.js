const sequelize = require('../config/db');
const User = require('./User');
const Cookie = require('./Cookie');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });

Order.belongsToMany(Cookie, { through: OrderItem, foreignKey: 'orderId' });
Cookie.belongsToMany(Order, { through: OrderItem, foreignKey: 'cookieId' });

OrderItem.belongsTo(Order, { foreignKey: 'orderId' });
OrderItem.belongsTo(Cookie, { foreignKey: 'cookieId' });

module.exports = {
  sequelize,
  User,
  Cookie,
  Order,
  OrderItem
};