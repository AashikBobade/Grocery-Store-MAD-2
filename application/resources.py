# CRUD

from flask_restful import Resource, Api, reqparse, fields, marshal, marshal_with
from flask_security import auth_required, roles_required, current_user
from flask import jsonify, request
from sqlalchemy import or_
from .models import Category, Product, Cart, Checkout, db
from sqlalchemy.orm import joinedload
from sqlalchemy.exc import SQLAlchemyError
# from .instances import cache


api = Api(prefix='/api')

parser = reqparse.RequestParser()
parser.add_argument('cat_name', type=str,
                    help='Topic is required should be a string', required=True)
parser.add_argument('description', type=str,
                    help='Write a description about the caterogy to be created', required=True)
from flask_restful import reqparse

parser1 = reqparse.RequestParser()
parser1.add_argument('pro_name', type=str, required=True, help='Product name cannot be blank')
parser1.add_argument('rate', type=int, required=True, help='Rate cannot be blank')
parser1.add_argument('unit', type=str, required=True, help='Unit cannot be blank')
parser1.add_argument('doe', type=str, required=True, help='Date of entry cannot be blank')
parser1.add_argument('quantity', type=int, required=True, help='Quantity cannot be blank')
parser1.add_argument('cat_id', type=int, required=True, help='Category ID cannot be blank')


class Creator(fields.Raw):
    def format(self, user):
        return user.email


category_fields = {
    'cat_id': fields.Integer,
    'cat_name': fields.String,
    'description': fields.String,
    'is_approved': fields.Boolean,
    'creator': Creator
}

product_fields = {
    'pro_id': fields.Integer,
    'pro_name': fields.String,
    'rate': fields.Integer,
    'unit': fields.String,
    'doe': fields.String,
    'quantity': fields.Integer,
    'cat_id': fields.Integer,
}

class CatList(Resource):
    @auth_required("token")
    # @cache.cached(timeout=50)
    def get(self):
        if "admin" in current_user.roles:
            category = Category.query.all()
        else:
            category = Category.query.filter(or_(Category.is_approved == True, Category.creator == current_user)).all()
        if len(category) > 0:
            return marshal(category, category_fields)
        else:
            return {"message": "No Categorries Found"}, 404

    @auth_required("token")
    # @roles_required("manager")
    # @roles_required("admin")
    def post(self):
        if "admin" not in current_user.roles and "manager" not in current_user.roles:
            return {"message": "Unauthorized"}, 403
        args = parser.parse_args()
        category = Category(cat_name=args.get("cat_name"), description=args.get("description"), creator_id=current_user.user_id)
        db.session.add(category)
        db.session.commit()
        return {"message": "Category Created"}

class Cat(Resource):
    @auth_required("token")
    # @cache.cached(timeout=50)
    def get(self):
        if "admin" in current_user.roles:
            category = Category.query.all()
        else:
            category = Category.query.filter(or_(Category.is_approved == True, Category.creator == current_user)).all()
        if len(category) > 0:
            return marshal(category, category_fields)
        else:
            return {"message": "No Categorries Found"}, 404

    @auth_required("token")
    def delete(self, cat_id):
        print(f"cat_id: {cat_id}")
        if "admin" not in current_user.roles:
            return {"message": "Unauthorized"}, 403
        category = Category.query.get(cat_id)
        if category:
            db.session.delete(category)
            db.session.commit()
            return {"message": "Category Deleted"}
        else:
            return {"message": "Category Not Found"}, 404

    @auth_required("token")
    def put(self, cat_id):
        if "admin" not in current_user.roles:
            return {"message": "Unauthorized"}, 403
        args = parser.parse_args()
        category = Category.query.get(cat_id)
        if category:
            category.cat_name = args.get("cat_name", category.cat_name)
            category.description = args.get("description", category.description)
            category.is_approved = request.json['is_approved']
            db.session.commit()
            return {"message": "Category Updated"}
        else:
            return {"message": "Category Not Found"}, 404

api.add_resource(CatList, '/category')
api.add_resource(Cat, '/category/<int:cat_id>')


class EditRequest(Resource):
    @auth_required("token")
    def post(self):
        args = parser.parse_args()
        edit_request = EditRequest(cat_id=args.get("cat_id"), new_data=args.get("new_data"))
        db.session.add(edit_request)
        db.session.commit()
        return {"message": "Edit request created"}

    @auth_required("token")
    def put(self, request_id):
        edit_request = EditRequest.query.get(request_id)
        if edit_request:
            category = Category.query.get(edit_request.cat_id)
            if category:
                category.update(edit_request.new_data)
                db.session.delete(edit_request)
                db.session.commit()
                return {"message": "Edit request confirmed"}
            else:
                return {"message": "Category not found"}, 404
        else:
            return {"message": "Edit request not found"}, 404

api.add_resource(EditRequest, '/edit_request', '/edit_request/<int:request_id>')

class DeleteRequest(Resource):
    @auth_required("token")
    def post(self):
        args = parser.parse_args()
        delete_request = DeleteRequest(cat_id=args.get("cat_id"))
        db.session.add(delete_request)
        db.session.commit()
        return {"message": "Delete request created"}

    @auth_required("token")
    def put(self, request_id):
        delete_request = DeleteRequest.query.get(request_id)
        if delete_request:
            category = Category.query.get(delete_request.cat_id)
            if category:
                db.session.delete(category)
                db.session.delete(delete_request)
                db.session.commit()
                return {"message": "Delete request confirmed"}
            else:
                return {"message": "Category not found"}, 404
        else:
            return {"message": "Delete request not found"}, 404

api.add_resource(DeleteRequest, '/delete_request', '/delete_request/<int:request_id>')



class Pro(Resource):
    @auth_required("token")
    # @cache.cached(timeout=50)
    def get(self):
        product = Product.query.all()
        if len(product) > 0:
            return marshal(product, product_fields)
        else:
            return {"message": "No Products Found"}, 404

    @auth_required("token")
    def post(self):
        args = parser1.parse_args()
        product = Product(pro_name=args.get("pro_name"), 
                          rate=args.get("rate"), 
                          unit=args.get("unit"), 
                          doe=args.get("doe"), 
                          quantity=args.get("quantity"),
                          cat_id=args.get("cat_id"))
        db.session.add(product)
        db.session.commit()
        return {"message": "Product Created"}
    

api.add_resource(Pro, '/product')

class ProductResource(Resource):
    @auth_required("token")
    def delete(self, pro_id):
        print(f"pro_id: {pro_id}")
        if "admin" not in current_user.roles:
            return {"message": "Unauthorized"}, 403
        product = Product.query.get(pro_id)
        if product:
            db.session.delete(product)
            db.session.commit()
            return {"message": "Product Deleted"}
        else:
            return {"message": "Product Not Found"}, 404
    
    
    @auth_required("token")
    def put(self, pro_id):
        if "admin" not in current_user.roles:
            return {"message": "Unauthorized"}, 403
        args = parser1.parse_args()
        product = Product.query.get(pro_id)
        if product:
            product.pro_name = args.get("pro_name", product.pro_name)
            product.rate = args.get("rate", product.rate)
            product.unit = args.get("unit", product.unit)
            product.doe = args.get("doe", product.doe)
            product.quantity = args.get("quantity", product.quantity)
            db.session.commit()
            return {"message": "Product Updated"}
        else:
            return {"message": "Product Not Found"}, 404
        
api.add_resource(ProductResource, '/product/<int:pro_id>')


class AddToCartResource(Resource):
    parser = reqparse.RequestParser()
    parser.add_argument('product_id', type=int, required=True, help="Product ID cannot be blank.")
    parser.add_argument('quantity', type=int, required=True, help="Quantity cannot be blank.")

    @auth_required("token")

    def post(self):
        data = AddToCartResource.parser.parse_args()

        product_id = data['product_id']
        quantity = data['quantity']

        # Retrieve the product from the database
        product = Product.query.get(product_id)

        if not product:
            return {'message': 'Product not found'}, 404

        if quantity <= 0 or quantity > product.quantity:
            return {'message': 'Invalid quantity'}, 400

        # Calculate the total price
        total_price = product.rate * quantity

        # Create a cart item and add it to the user's cart
        cart_item = Cart(user_id=current_user.user_id, pro_id=product_id, quantity=quantity, total_price=total_price)
        db.session.add(cart_item)
        db.session.commit()

        return {'message': f'Added {quantity} unit {product.pro_name}  to your cart'}, 200

api.add_resource(AddToCartResource, '/add_to_cart')


class CartResource(Resource):
    @auth_required("token")
    def get(self):
        try:
            # Fetch the cart items for the current user from the database
            cart_items = Cart.query.filter_by(user_id=current_user.user_id).all()

            # Convert the cart items to a format that can be sent as a JSON response
            cart_items_data = [{'cart_id': item.cart_id,
                                'product': {
                                    'pro_id': item.product.pro_id,
                                    'pro_name': item.product.pro_name,
                                    'rate': item.product.rate,
                                    'unit': item.product.unit
                                }, 
                                'quantity': item.quantity,
                                'total_price': item.total_price
                                } for item in cart_items]

            return cart_items_data, 200
        except Exception as e:
            # Return an error response if something goes wrong
            return {'error': str(e)}, 500

api.add_resource(CartResource, '/cart_items')

class CartItemResource(Resource):
    @auth_required("token")
    def delete(self, cart_id):
        try:
            # Fetch the cart item from the database
            cart_item = Cart.query.get(cart_id)

            # Check if the cart item exists and belongs to the current user
            if cart_item and cart_item.user_id == current_user.user_id:
                # Delete the cart item
                db.session.delete(cart_item)
                db.session.commit()

                return {'message': 'Cart item removed successfully'}, 200
            else:
                return {'error': 'Cart item not found'}, 404

        except Exception as e:
            # Print the exception message to the console
            print(str(e))
            # Return an error response
            return {'error': str(e)}, 500
        
    @auth_required("token")
    def delete(self, cart_id):
        try:
            # Fetch the cart item from the database
            cart_item = Cart.query.get(cart_id)

            # Check if the cart item exists and belongs to the current user
            if cart_item and cart_item.user_id == current_user.user_id:
                # Delete the cart item
                db.session.delete(cart_item)
                db.session.commit()

                return {'message': 'Cart item removed successfully'}, 200
            else:
                return {'error': 'Cart item not found'}, 404

        except Exception as e:
            # Print the exception message to the console
            print(str(e))
            # Return an error response
            return {'error': str(e)}, 500

# Add the CartItemResource to the API
api.add_resource(CartItemResource, '/cart_items/<int:cart_id>')


class CheckoutResource(Resource):
    @auth_required("token")
    def get(self):
        try:
            # Fetch the last checkout record for the current user
            checkout_record = Checkout.query.filter_by(user_id=current_user.user_id).order_by(Checkout.checkout_id.desc()).first()

            if not checkout_record:
                return {'error': 'No checkout records found'}, 404

            # Fetch the purchased items for the last checkout
            # In your get method
            purchased_items = checkout_record.purchased_items
            # purchased_items = [{'product_name': item.product_name, 'quantity': item.quantity, 'total_price': item.total_price} for item in purchased_items]

            # Return the checkout details
            return {
                'checkout_id': checkout_record.checkout_id,
                'purchased_items': purchased_items,
                'total_quantity': checkout_record.total_quantity,
                'total_price': checkout_record.total_price
            }, 200

        except Exception as e:
            # Print the exception message to the console
            print(str(e))
            # Return an error response
            return {'error': str(e)}, 500


    @auth_required("token")
    def post(self):
        try:
            # Fetch the cart items for the current user
            cart_items = Cart.query.filter_by(user_id=current_user.user_id).options(db.joinedload(Cart.product)).all()

            if not cart_items:
                return {'error': 'Your cart is empty'}, 400

            # Dictionaries to store the quantity of each product to be updated
            quantity_to_update = {}

            # List to store information about the purchased items
            purchased_items = []

            # Calculating the total quantity and total price
            total_quantity = 0
            total_price = 0.0

            for item in cart_items:
                product = item.product
                if product.quantity < item.quantity:
                    return {'error': f'Not enough stock available for {product.pro_name}.'}, 400

                # Updating the product's quantity and calculating the total price
                product.quantity -= item.quantity
                total_quantity += item.quantity
                total_price += item.total_price

                # Tracking the quantity to update in the 'quantity_to_update' dictionary
                quantity_to_update[product.pro_id] = product.quantity

                # Storing information about the purchased item to display after a order is placed
                purchased_items.append({
                    'product_name': product.pro_name,
                    'quantity': item.quantity,
                    'total_price': item.total_price
                })

            print(purchased_items)

            # Creating a new Checkout record
            checkout_record = Checkout(
                user_id=current_user.user_id,
                total_quantity=total_quantity,
                total_price=total_price,
                purchased_items=purchased_items,  # Store purchased_items in the new column

            )

            # Adding the checkout record to the session and deleting the cart items
            db.session.add(checkout_record)
            for item in cart_items:
                db.session.delete(item)

            # Commit the changes to the database
            db.session.commit()

            # Updating the product quantities in the database
            for pro_id, new_quantity in quantity_to_update.items():
                product = Product.query.get(pro_id)
                product.quantity = new_quantity

            # Commit the product quantity updates
            db.session.commit()

            print(purchased_items)

            # Return the purchased items along with the checkout details
            return {
                'purchased_items': purchased_items,
                'total_quantity': total_quantity,
                'total_price': total_price
            }, 200

        except SQLAlchemyError as e:
            # This block will catch any SQLAlchemy errors
            print(str(e))
            return {'error': 'Database error: ' + str(e)}, 500
        except KeyError as e:
            # This block will catch any KeyError errors
            print(str(e))
            return {'error': 'Missing key in request data: ' + str(e)}, 400
        except Exception as e:
            # This block will catch any other exceptions
            print(str(e))
            return {'error': 'Unexpected error: ' + str(e)}, 500


# Add the CheckoutResource to the API
api.add_resource(CheckoutResource, '/checkout')